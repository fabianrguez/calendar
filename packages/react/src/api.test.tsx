import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";
import { useCalendarApi } from "./hooks/use-calendar-api";
import { useCalendarStore } from "./hooks/use-calendar-store";

const date = new Date(2024, 1, 15);

describe("grouped props", () => {
  it("`editable` enables adding events", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultDate={date} editable />);
    await user.click(document.querySelector('[data-date="2024-02-20"]')!);
    expect(screen.getByPlaceholderText("Event title")).toBeInTheDocument();
  });

  it("`permissions` can override `editable`", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultDate={date} editable permissions={{ add: false }} />);
    await user.click(document.querySelector('[data-date="2024-02-20"]')!);
    expect(screen.queryByPlaceholderText("Event title")).not.toBeInTheDocument();
  });
});

describe("useCalendarStore", () => {
  it("keeps the calendar in sync with store changes", () => {
    const { result } = renderHook(() => useCalendarStore());

    render(<Calendar {...result.current.calendarProps} defaultDate={date} locale="en-US" />);
    act(() => {
      result.current.store.addEvent({ title: "Pushed", start: new Date(2024, 1, 15, 9) });
    });
    expect(result.current.events).toHaveLength(1);
  });

  it("renders store events in the calendar", () => {
    const Harness = () => {
      const { store, calendarProps } = useCalendarStore();

      return (
        <>
          <button type="button" onClick={() => store.addEvent({ title: "Pushed", start: new Date(2024, 1, 15, 9) })}>
            push
          </button>
          <Calendar {...calendarProps} defaultDate={date} />
        </>
      );
    };

    render(<Harness />);
    act(() => screen.getByText("push").click());
    expect(screen.getByLabelText("Event Pushed")).toBeInTheDocument();
  });
});

const dragStandup = () => {
  const target = document.querySelector('[data-date="2024-02-21"]') as HTMLElement;

  document.elementFromPoint = () => document.querySelector('[data-date="2024-02-15"]');
  fireEvent.pointerDown(screen.getByLabelText("Event Standup"), { pointerId: 1, button: 0, clientX: 1, clientY: 1 });
  document.elementFromPoint = () => target;
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 50, clientY: 50 });
  fireEvent.pointerUp(window, { pointerId: 1, clientX: 50, clientY: 50 });
};

const standup = () => [{ id: "1", title: "Standup", start: new Date(2024, 1, 15, 9), end: new Date(2024, 1, 15, 10) }];

describe("cancelling moves", () => {
  it("does not apply the move when onEventMove returns false", () => {
    const onChange = vi.fn();

    render(<Calendar defaultEvents={standup()} defaultDate={date} onChange={onChange} onEventMove={() => false} />);
    dragStandup();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reverts when the returned promise resolves to false", async () => {
    const onChange = vi.fn();

    render(
      <Calendar
        defaultEvents={standup()}
        defaultDate={date}
        onChange={onChange}
        onEventMove={() => Promise.resolve(false)}
      />,
    );
    dragStandup();
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(2));
    expect(onChange.mock.calls[1][0][0].start).toEqual(new Date(2024, 1, 15, 9));
  });
});

describe("boolean aliases", () => {
  it("`toolbar={false}` hides the toolbar", () => {
    render(<Calendar defaultDate={date} toolbar={false} />);
    expect(screen.queryByRole("button", { name: "Today" })).not.toBeInTheDocument();
  });

  it("`draggable={false}` disables dragging", () => {
    const onEventMove = vi.fn();

    render(<Calendar defaultEvents={standup()} defaultDate={date} draggable={false} onEventMove={onEventMove} />);
    dragStandup();
    expect(onEventMove).not.toHaveBeenCalled();
  });
});

describe("useCalendarApi", () => {
  it("exposes view, date and navigation to custom renders", async () => {
    const user = userEvent.setup();
    const Bar = () => {
      const api = useCalendarApi();

      return (
        <div>
          <span>{api.title}</span>
          <button type="button" onClick={api.next}>
            go
          </button>
        </div>
      );
    };

    render(<Calendar defaultDate={date} locale="en-US" renderToolbar={() => <Bar />} />);
    expect(screen.getByText("February 2024")).toBeInTheDocument();
    await user.click(screen.getByText("go"));
    expect(screen.getByText("March 2024")).toBeInTheDocument();
  });
});

describe("customViews", () => {
  const fortnight = {
    label: "Fortnight",
    range: (d: Date) => ({
      start: new Date(d.getFullYear(), d.getMonth(), d.getDate()),
      end: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 14),
    }),
    navigate: (d: Date, dir: -1 | 1) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 14 * dir),
    title: (d: Date) => `Fortnight of ${d.getDate()}`,
    render: ({ events }: { events: { id: string; title: string }[] }) => (
      <ul data-testid="fortnight">
        {events.map((e) => (
          <li key={e.id}>{e.title}</li>
        ))}
      </ul>
    ),
  };

  const events = [
    { id: "in", title: "Inside", start: new Date(2024, 1, 20, 9), end: new Date(2024, 1, 20, 10) },
    { id: "out", title: "Outside", start: new Date(2024, 2, 20, 9), end: new Date(2024, 2, 20, 10) },
  ];

  it("lists it in the toolbar, renders only events in its range and navigates with its own step", async () => {
    const user = userEvent.setup();

    render(
      <Calendar
        defaultDate={date}
        events={events}
        customViews={{ fortnight }}
        views={["month", "fortnight"]}
        defaultView="fortnight"
      />,
    );
    expect(screen.getByTestId("fortnight")).toHaveTextContent("Inside");
    expect(screen.getByTestId("fortnight")).not.toHaveTextContent("Outside");
    expect(screen.getByText("Fortnight of 15")).toBeInTheDocument();
    await user.click(screen.getByLabelText("Next"));
    expect(screen.getByText("Fortnight of 29")).toBeInTheDocument();
  });

  it("switches from and to built-in views", async () => {
    const user = userEvent.setup();

    render(<Calendar defaultDate={date} customViews={{ fortnight }} views={["month", "fortnight"]} />);
    await user.click(screen.getByRole("button", { name: "Fortnight" }));
    expect(screen.getByTestId("fortnight")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Month" }));
    expect(screen.queryByTestId("fortnight")).not.toBeInTheDocument();
  });
});
