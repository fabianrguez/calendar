import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";
import type { CalendarApi, CalendarEvent } from "./types";

const date = new Date(2024, 1, 15);

const events = (): CalendarEvent[] => [
  {
    id: "1",
    title: "Standup",
    start: new Date(2024, 1, 15, 9),
    end: new Date(2024, 1, 15, 10),
    calendarId: "work",
    resourceId: "room-a",
  },
  {
    id: "2",
    title: "Gym",
    start: new Date(2024, 1, 15, 18),
    end: new Date(2024, 1, 15, 19),
    calendarId: "home",
    resourceId: "room-b",
  },
];

const calendars = [
  { id: "work", label: "Work", color: "#2563eb" },
  { id: "home", label: "Home", color: "#16a34a" },
];

const resources = [
  { id: "room-a", title: "Room A", color: "#2563eb" },
  { id: "room-b", title: "Room B" },
];

const violations = async (container: HTMLElement) =>
  (await axe.run(container, { rules: { "color-contrast": { enabled: false } } })).violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`,
  );

beforeEach(() => localStorage.clear());

describe("undo / redo", () => {
  it("undoes and redoes changes with the keyboard and the toolbar", async () => {
    const user = userEvent.setup();

    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        locale="en-US"
        undoRedo
        permissions={{ remove: true }}
        popover
      />,
    );
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();

    const chip = screen.getByLabelText("Event Standup");

    chip.focus();
    await user.keyboard("{Delete}");
    expect(screen.queryByLabelText("Event Standup")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByLabelText("Event Standup")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Redo" }));
    expect(screen.queryByLabelText("Event Standup")).not.toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("region"), { key: "z", ctrlKey: true });
    expect(screen.getByLabelText("Event Standup")).toBeInTheDocument();
  });

  it("is exposed through apiRef and respects the step limit", () => {
    const ref = createRef<CalendarApi>();

    render(
      <Calendar defaultEvents={events()} defaultDate={date} apiRef={ref} undoRedo={1} permissions={{ remove: true }} />,
    );
    expect(ref.current?.canUndo()).toBe(false);
  });
});

describe("multiple calendars", () => {
  it("hides the events of an unchecked calendar and colors by calendar", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultEvents={events()} defaultDate={date} locale="en-US" calendars={calendars} />);
    expect(screen.getByLabelText("Event Standup")).toHaveStyle({ borderLeftColor: "#2563eb" });

    await user.click(screen.getByRole("checkbox", { name: /Work/ }));
    expect(screen.queryByLabelText("Event Standup")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Event Gym")).toBeInTheDocument();
  });

  it("starts hidden when `visible` is false", () => {
    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        calendars={[{ ...calendars[0], visible: false }, calendars[1]]}
      />,
    );

    expect(screen.queryByLabelText("Event Standup")).not.toBeInTheDocument();
  });
});

describe("timeline view", () => {
  it("renders one row per resource with its events", () => {
    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        defaultView="timeline"
        resources={resources}
        locale="en-US"
      />,
    );

    expect(screen.getByRole("rowheader", { name: /Room A/ })).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: /Room B/ })).toBeInTheDocument();

    const rows = screen.getAllByRole("row");
    const roomA = rows.find((r) => r.textContent?.includes("Room A"));

    expect(roomA?.querySelector("[data-event-id]")?.getAttribute("aria-label")).toBe("Event Standup");
  });

  it("moves an event to the next resource with Alt+ArrowDown", async () => {
    const user = userEvent.setup();
    const onEventMove = vi.fn();

    render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        defaultView="timeline"
        resources={resources}
        onEventMove={onEventMove}
      />,
    );

    screen.getByLabelText("Event Standup").focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(onEventMove).toHaveBeenCalledTimes(1);
    expect(onEventMove.mock.calls[0][0].next.resourceId).toBe("room-b");
  });
});

describe("mobile and navigation", () => {
  it("goes to the next period with a quick swipe", () => {
    const onDateChange = vi.fn();

    render(<Calendar defaultDate={date} defaultView="day" onDateChange={onDateChange} />);
    const view = document.querySelector(".cal-view")!;

    fireEvent.touchStart(view, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(view, { changedTouches: [{ clientX: 80, clientY: 105 }] });
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(onDateChange.mock.calls[0][0].getDate()).toBe(16);
  });

  it("switches to mobileView on narrow screens", () => {
    const listeners: (() => void)[] = [];

    window.matchMedia = ((q: string) => ({
      matches: true,
      media: q,
      addEventListener: (_: string, l: () => void) => listeners.push(l),
      removeEventListener: () => {},
    })) as never;

    render(<Calendar defaultDate={date} defaultView="month" mobileView="agenda" />);
    expect(screen.getByRole("button", { name: "Agenda" })).toHaveAttribute("aria-pressed", "true");
    delete (window as { matchMedia?: unknown }).matchMedia;
  });
});

describe("accessibility", () => {
  it.each(["month", "week", "agenda", "year"] as const)("has no axe violations in %s view", async (view) => {
    const { container } = render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        defaultView={view}
        views={["month", "week", "agenda", "year"]}
        undoRedo
        printable
        calendars={calendars}
      />,
    );

    expect(await violations(container)).toEqual([]);
  });

  it("has no axe violations in the timeline view or the event form", async () => {
    const user = userEvent.setup();

    const { container } = render(
      <Calendar
        defaultEvents={events()}
        defaultDate={date}
        defaultView="timeline"
        resources={resources}
        calendars={calendars}
        permissions={{ add: true, edit: true }}
      />,
    );

    expect(await violations(container)).toEqual([]);

    await user.click(screen.getByLabelText("Event Standup"));
    expect(await violations(document.body)).toEqual([]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("announces the new period", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultDate={date} locale="en-US" />);
    await user.click(screen.getByLabelText("Next"));
    await act(async () => {});
    expect(screen.getByRole("status")).toHaveTextContent("Showing March 2024");
  });
});
