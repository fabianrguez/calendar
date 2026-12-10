import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";
import type { CalendarEvent } from "./types";

const events = (): CalendarEvent[] => [
  { id: "1", title: "Standup", start: new Date(2024, 1, 15, 9), end: new Date(2024, 1, 15, 10) },
  { id: "2", title: "Holiday", start: new Date(2024, 1, 16), end: new Date(2024, 1, 17), allDay: true },
];

const date = new Date(2024, 1, 15);

// jsdom has no layout: make elementFromPoint return the given cell.
const pointerAt = (el: Element) => {
  document.elementFromPoint = () => el;
};

beforeEach(() => localStorage.clear());

describe("Calendar", () => {
  it("renders the month view with events and a title", () => {
    render(<Calendar defaultEvents={events()} defaultDate={date} locale="en-US" />);
    expect(screen.getByText("February 2024")).toBeInTheDocument();
    expect(screen.getByLabelText("Event Standup")).toBeInTheDocument();
    expect(screen.getByLabelText("Event Holiday")).toBeInTheDocument();
  });

  it("switches views and navigates", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();

    render(<Calendar defaultEvents={events()} defaultDate={date} locale="en-US" onViewChange={onViewChange} />);
    await user.click(screen.getByRole("button", { name: "Agenda" }));
    expect(onViewChange).toHaveBeenCalledWith("agenda");
    expect(screen.getByText("Standup")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Week" }));
    expect(screen.getAllByText("Holiday")).toHaveLength(1);
    await user.click(screen.getByLabelText("Next"));
    expect(screen.queryByText("Standup")).not.toBeInTheDocument();
  });

  it("limits to the selected views", () => {
    render(<Calendar views={["week", "day"]} defaultDate={date} />);
    expect(screen.queryByRole("button", { name: "Month" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Week", pressed: true })).toBeInTheDocument();
  });

  it("is read-only by default", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultEvents={events()} defaultDate={date} />);
    await user.click(screen.getByLabelText("Event Standup"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("adds an event from a day cell", async () => {
    const user = userEvent.setup();
    const onEventAdd = vi.fn();
    const onChange = vi.fn();

    render(<Calendar defaultDate={date} permissions={{ add: true }} onEventAdd={onEventAdd} onChange={onChange} />);
    const cell = document.querySelector('[data-date="2024-02-20"]')!;

    await user.click(cell);
    await user.type(screen.getByPlaceholderText("Event title"), "Review");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onEventAdd).toHaveBeenCalledTimes(1);
    expect(onEventAdd.mock.calls[0][0]).toMatchObject({ title: "Review", start: new Date(2024, 1, 20, 9) });
    expect(screen.getByLabelText("Event Review")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalled();
  });

  it("edits and removes an event", async () => {
    const user = userEvent.setup();
    const onEventEdit = vi.fn();
    const onEventRemove = vi.fn();

    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        permissions={{ edit: true, remove: true }}
        onEventEdit={onEventEdit}
        onEventRemove={onEventRemove}
      />,
    );

    await user.click(screen.getByLabelText("Event Standup"));
    const input = screen.getByPlaceholderText("Event title");

    await user.clear(input);
    await user.type(input, "Sync");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onEventEdit).toHaveBeenCalledWith(expect.objectContaining({ id: "1", title: "Sync" }));
    await user.click(screen.getByLabelText("Event Sync"));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onEventRemove).toHaveBeenCalled();
    expect(screen.queryByLabelText("Event Sync")).not.toBeInTheDocument();
  });

  it("moves an event to another day with the pointer, keeping the time", () => {
    const onEventMove = vi.fn();

    render(<Calendar defaultEvents={events()} defaultDate={date} onEventMove={onEventMove} />);
    const target = document.querySelector('[data-date="2024-02-21"]') as HTMLElement;

    pointerAt(document.querySelector('[data-date="2024-02-15"]') as HTMLElement);
    fireEvent.pointerDown(screen.getByLabelText("Event Standup"), { pointerId: 1, button: 0, clientX: 1, clientY: 1 });
    pointerAt(target);
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 50 });
    expect(target).toHaveAttribute("data-drop-over");
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 50, clientY: 50 });
    expect(onEventMove.mock.calls[0][0].next.start).toEqual(new Date(2024, 1, 21, 9));
    expect(onEventMove.mock.calls[0][0].next.end).toEqual(new Date(2024, 1, 21, 10));
  });

  it("does not move events with draggable={false}", () => {
    const onEventMove = vi.fn();

    render(<Calendar defaultEvents={events()} defaultDate={date} onEventMove={onEventMove} draggable={false} />);
    pointerAt(document.querySelector('[data-date="2024-02-21"]') as HTMLElement);
    fireEvent.pointerDown(screen.getByLabelText("Event Standup"), { pointerId: 1, button: 0 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onEventMove).not.toHaveBeenCalled();
  });

  it("moves onto a time slot in week view and resizes both edges", () => {
    const onEventMove = vi.fn();
    const onEventResize = vi.fn();

    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        defaultView="week"
        hourHeight={48}
        onEventMove={onEventMove}
        onEventResize={onEventResize}
      />,
    );

    const col = document.querySelector(
      '[data-day-column], [data-cal-target="time"][data-date="2024-02-14"]',
    ) as HTMLElement;

    col.getBoundingClientRect = () => ({
      top: 0,
      left: 0,
      right: 100,
      bottom: 1152,
      width: 100,
      height: 1152,
      x: 0,
      y: 0,
      toJSON() {},
    });

    pointerAt(col);

    fireEvent.pointerDown(screen.getByLabelText("Event Standup"), { pointerId: 1, button: 0, clientX: 1, clientY: 1 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 48 * 14 + 10 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 50, clientY: 48 * 14 + 10 });
    expect(onEventMove.mock.calls[0][0].next.start).toEqual(new Date(2024, 1, 14, 14, 0));

    const handle = (edge: string) =>
      document.querySelector(`[data-event-id="1"] [data-resize-handle="${edge}"]`) as HTMLElement;

    fireEvent.pointerDown(handle("end"), { pointerId: 2, button: 0 });
    fireEvent.pointerMove(window, { pointerId: 2, clientX: 50, clientY: 48 * 16 });
    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(onEventResize.mock.calls[0][0].next.end).toEqual(new Date(2024, 1, 14, 16, 0));

    fireEvent.pointerDown(handle("start"), { pointerId: 3, button: 0 });
    fireEvent.pointerMove(window, { pointerId: 3, clientX: 50, clientY: 48 * 13 });
    fireEvent.pointerUp(window, { pointerId: 3 });
    expect(onEventResize.mock.calls[1][0].next.start).toEqual(new Date(2024, 1, 14, 13, 0));
  });

  it("resizes an all-day bar to more days in month view", () => {
    const onEventResize = vi.fn();

    render(<Calendar defaultEvents={events()} defaultDate={date} onEventResize={onEventResize} />);
    pointerAt(document.querySelector('[data-date="2024-02-18"]') as HTMLElement);

    fireEvent.pointerDown(document.querySelector('[data-event-id="2"] [data-resize-handle="end"]')!, {
      pointerId: 1,
      button: 0,
    });

    fireEvent.pointerMove(window, { pointerId: 1, clientX: 5, clientY: 5 });
    fireEvent.pointerUp(window, { pointerId: 1 });
    const next = onEventResize.mock.calls[0][0].next;

    expect(next.start).toEqual(new Date(2024, 1, 16));
    expect(next.end).toEqual(new Date(2024, 1, 19));
  });

  it("draws multi-day events as one bar across days", () => {
    const multi: CalendarEvent[] = [
      { id: "m", title: "Trip", start: new Date(2024, 1, 14), end: new Date(2024, 1, 17), allDay: true },
    ];

    render(<Calendar defaultEvents={multi} defaultDate={date} />);
    expect(screen.getAllByLabelText("Event Trip")).toHaveLength(1);
  });

  it("selects a range by dragging across days and opens the form", () => {
    const onSlotSelect = vi.fn();

    render(<Calendar defaultDate={date} permissions={{ add: true }} onSlotSelect={onSlotSelect} />);
    const from = document.querySelector('[data-date="2024-02-20"]') as HTMLElement;
    const to = document.querySelector('[data-date="2024-02-22"]') as HTMLElement;

    pointerAt(from);
    fireEvent.pointerDown(from, { pointerId: 1, button: 0 });
    pointerAt(to);
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 50, clientY: 50 });

    expect(onSlotSelect).toHaveBeenCalledWith({
      start: new Date(2024, 1, 20),
      end: new Date(2024, 1, 23),
      allDay: true,
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("starts a touch drag only after a long press", () => {
    vi.useFakeTimers();
    const onEventMove = vi.fn();

    render(<Calendar defaultEvents={events()} defaultDate={date} onEventMove={onEventMove} />);
    const target = document.querySelector('[data-date="2024-02-21"]') as HTMLElement;

    pointerAt(document.querySelector('[data-date="2024-02-15"]') as HTMLElement);
    const chip = screen.getByLabelText("Event Standup");

    fireEvent.pointerDown(chip, { pointerId: 1, pointerType: "touch", clientX: 1, clientY: 1 });
    pointerAt(target);
    fireEvent.pointerMove(window, { pointerId: 1, pointerType: "touch", clientX: 50, clientY: 50 });
    fireEvent.pointerUp(window, { pointerId: 1, pointerType: "touch" });
    expect(onEventMove).not.toHaveBeenCalled(); // moved before the long press = scroll
    pointerAt(document.querySelector('[data-date="2024-02-15"]') as HTMLElement);
    fireEvent.pointerDown(chip, { pointerId: 2, pointerType: "touch", clientX: 1, clientY: 1 });
    pointerAt(target);
    act(() => void vi.advanceTimersByTime(400));
    fireEvent.pointerMove(window, { pointerId: 2, pointerType: "touch", clientX: 2, clientY: 2 });
    fireEvent.pointerUp(window, { pointerId: 2, pointerType: "touch" });
    vi.useRealTimers();
    expect(onEventMove).toHaveBeenCalledTimes(1);
  });

  it("supports custom rendering, classNames and labels", () => {
    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        labels={{ today: "Hoy", views: { month: "Mes" } as never }}
        classNames={{ toolbar: "custom-toolbar", event: "custom-event" }}
        renderEvent={({ event }) => <b>custom {event.title}</b>}
      />,
    );

    expect(screen.getByText("Hoy")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mes" })).toBeInTheDocument();
    expect(screen.getByText("custom Standup")).toBeInTheDocument();
    expect(document.querySelector(".custom-toolbar")).toBeInTheDocument();
    expect(within(screen.getByLabelText("Event Standup")).getByText("custom Standup")).toBeInTheDocument();
  });

  it("persists events to storage", () => {
    const save = vi.fn();

    render(<Calendar defaultDate={date} storage={{ load: () => null, save }} permissions={{ add: true }} />);
    fireEvent.click(document.querySelector('[data-date="2024-02-20"]')!);
    fireEvent.change(screen.getByPlaceholderText("Event title"), { target: { value: "X" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(save).toHaveBeenCalledTimes(1);
  });

  describe("recurring events", () => {
    const series = (): CalendarEvent[] => [
      {
        id: "r",
        title: "Gym",
        start: new Date(2024, 1, 5, 18),
        end: new Date(2024, 1, 5, 19),
        recurrence: { freq: "weekly" },
      },
    ];

    it("shows every occurrence and keeps a single stored event", () => {
      const onChange = vi.fn();

      render(<Calendar defaultEvents={series()} defaultDate={date} onChange={onChange} />);
      expect(screen.getAllByLabelText("Event Gym")).toHaveLength(4);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("edits only the clicked occurrence by default", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();

      render(
        <Calendar
          defaultEvents={series()}
          defaultDate={date}
          permissions={{ edit: true, remove: true }}
          onChange={onChange}
        />,
      );
      await user.click(screen.getAllByLabelText("Event Gym")[1]);
      expect(screen.getByRole("radio", { name: "This event" })).toBeChecked();
      await user.clear(screen.getByPlaceholderText("Event title"));
      await user.type(screen.getByPlaceholderText("Event title"), "Swim");
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(screen.getAllByLabelText("Event Gym")).toHaveLength(3);
      expect(screen.getAllByLabelText("Event Swim")).toHaveLength(1);
      expect(onChange.mock.lastCall![0]).toHaveLength(2);
    });

    it("deletes the whole series and creates one from the default form", async () => {
      const user = userEvent.setup();

      render(<Calendar defaultEvents={series()} defaultDate={date} editable />);
      await user.click(screen.getAllByLabelText("Event Gym")[0]);
      await user.click(screen.getByRole("radio", { name: "All events" }));
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(screen.queryByLabelText("Event Gym")).not.toBeInTheDocument();

      await user.click(document.querySelector('[data-date="2024-02-20"]')!);
      await user.type(screen.getByPlaceholderText("Event title"), "Review");
      await user.selectOptions(screen.getByRole("combobox", { name: "Repeat" }), "daily");
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(screen.getAllByLabelText("Event Review").length).toBeGreaterThan(5);
    });

    it("lets a custom form pick the scope", async () => {
      const user = userEvent.setup();

      render(
        <Calendar
          defaultEvents={series()}
          defaultDate={date}
          permissions={{ edit: true }}
          renderEventForm={({ event, submit }) => (
            <button type="button" onClick={() => submit({ title: "Custom" }, { scope: "following" })}>
              {event?.seriesId}
            </button>
          )}
        />,
      );

      await user.click(screen.getAllByLabelText("Event Gym")[2]);
      await user.click(screen.getByRole("button", { name: "r" }));
      expect(screen.getAllByLabelText("Event Gym")).toHaveLength(2);
      expect(screen.getAllByLabelText("Event Custom")).toHaveLength(2);
    });
  });

  it("can disable animations", () => {
    const { container, rerender } = render(<Calendar defaultDate={date} />);

    expect(container.querySelector("[data-cal-animated]")).toBeInTheDocument();
    rerender(<Calendar defaultDate={date} animated={false} />);
    expect(container.querySelector("[data-cal-animated]")).not.toBeInTheDocument();
    expect(document.querySelector("style[data-calendar-animations]")).not.toBeInTheDocument();
  });

  describe("business hours, views and UX", () => {
    it("hides weekends and shows week numbers", () => {
      render(<Calendar defaultDate={date} weekends={false} weekNumbers locale="en-US" />);
      expect(screen.queryByText("Sun", { exact: false })).not.toBeInTheDocument();
      expect(screen.getAllByRole("columnheader")).toHaveLength(5);
      expect(screen.getByText("W7")).toBeInTheDocument();
    });

    it("shades closed hours in the time grid", () => {
      const { container } = render(<Calendar defaultView="day" defaultDate={date} businessHours />);

      expect(container.querySelectorAll("[data-non-business]")).toHaveLength(2);
    });

    it("blocks selections outside business hours", () => {
      const onSlotSelect = vi.fn();

      render(
        <Calendar
          defaultView="day"
          defaultDate={date}
          businessHours
          constrainToBusinessHours
          permissions={{ add: true }}
          onSlotSelect={onSlotSelect}
        />,
      );

      const col = document.querySelector("[data-cal-target='time']")!;

      pointerAt(col);
      fireEvent.click(col, { clientY: 0 });
      expect(onSlotSelect).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders the year and N-days views", async () => {
      const user = userEvent.setup();

      render(
        <Calendar
          defaultEvents={events()}
          defaultDate={date}
          views={["month", "days", "year", "day"]}
          dayCount={4}
          locale="en-US"
        />,
      );

      await user.click(screen.getByRole("button", { name: "Days" }));
      expect(screen.getAllByText("Standup")).toHaveLength(1);
      expect(document.querySelectorAll("[data-cal-target='time']")).toHaveLength(4);
      await user.click(screen.getByRole("button", { name: "Year" }));
      expect(screen.getByText("2024")).toBeInTheDocument();
      expect(document.querySelector("[data-date='2024-02-15'][data-has-events]")).toBeInTheDocument();
    });

    it("opens an event popover and a +more popover", async () => {
      const user = userEvent.setup();

      const many = Array.from({ length: 5 }, (_, i) => ({
        id: `m${i}`,
        title: `Ev${i}`,
        start: new Date(2024, 1, 15, 8 + i),
        end: new Date(2024, 1, 15, 9 + i),
      }));

      render(<Calendar defaultEvents={many} defaultDate={date} popover permissions={{ edit: true, remove: true }} />);
      await user.click(screen.getByRole("button", { name: /\+\d more|more/i }));
      const list = screen.getByRole("dialog");

      await user.click(within(list).getByText("Ev4"));
      expect(screen.getByRole("dialog", { name: "Ev4" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(screen.queryByLabelText("Event Ev4")).not.toBeInTheDocument();
    });

    it("moves an event with Alt+Arrow and respects eventAllow", () => {
      const onEventMove = vi.fn();
      const { rerender } = render(<Calendar defaultEvents={events()} defaultDate={date} onEventMove={onEventMove} />);

      fireEvent.keyDown(screen.getByLabelText("Event Standup"), { key: "ArrowRight", altKey: true });
      expect(onEventMove.mock.calls[0][0].next.start).toEqual(new Date(2024, 1, 16, 9));
      onEventMove.mockClear();

      rerender(
        <Calendar defaultEvents={events()} defaultDate={date} onEventMove={onEventMove} eventAllow={() => false} />,
      );

      fireEvent.keyDown(screen.getByLabelText("Event Standup"), { key: "ArrowDown", altKey: true });
      expect(onEventMove).not.toHaveBeenCalled();
    });

    it("moves focus between month cells with the arrow keys", () => {
      render(<Calendar defaultDate={date} />);
      const cell = document.querySelector<HTMLElement>("[data-cal-target='day'][data-date='2024-02-15']")!;

      cell.focus();
      fireEvent.keyDown(cell, { key: "ArrowRight" });
      expect(document.activeElement).toBe(document.querySelector("[data-date='2024-02-16'][data-cal-target='day']"));
    });

    it("jumps to another year, month and week from the title picker", async () => {
      const user = userEvent.setup();

      render(<Calendar defaultDate={date} locale="en-US" />);
      await user.click(screen.getByRole("button", { name: /February 2024/ }));
      await user.click(screen.getByRole("button", { name: "Next Year" }));
      await user.click(screen.getByRole("button", { name: "Sep" }));
      expect(screen.getByText("September 2025")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /September 2025/ }));
      const week = screen.getByRole("spinbutton", { name: "Week" });

      await user.clear(week);
      await user.type(week, "1{Enter}");
      expect(screen.getByText("December 2024")).toBeInTheDocument();
    });
  });
});

describe("development warnings", () => {
  it("explains controlled mode without onChange and invalid events", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const bad = [{ id: "x", title: "Bad", start: "2024-02-15", end: "2024-02-16" }] as unknown as CalendarEvent[];

    render(<Calendar events={bad} permissions={{ edit: true }} defaultDate={date} />);
    const messages = warn.mock.calls.map((c) => c[0]);

    expect(messages.some((m) => m.includes("no `onChange`"))).toBe(true);
    expect(messages.some((m) => m.includes("Date objects"))).toBe(true);
    warn.mockRestore();
  });

  it("stays silent with a correct setup", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    render(<Calendar events={events()} onChange={() => {}} permissions={{ edit: true }} defaultDate={date} />);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
