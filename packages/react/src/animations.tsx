const CSS = `
@keyframes cal-view-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cal-event-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@keyframes cal-fade-in{from{opacity:0}to{opacity:1}}
@keyframes cal-dialog-in{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}
[data-cal-animated] .cal-view{animation:cal-view-in .22s ease-out}
[data-cal-animated] .cal-event{animation:cal-event-in .2s ease-out both}
[data-cal-animated].cal-overlay{animation:cal-fade-in .15s ease-out}
[data-cal-animated].cal-overlay .cal-dialog{animation:cal-dialog-in .2s ease-out}
@media (prefers-reduced-motion:reduce){
[data-cal-animated] .cal-view,[data-cal-animated] .cal-event,[data-cal-animated].cal-overlay,[data-cal-animated].cal-overlay .cal-dialog{animation:none}
}
`;

/** Keyframes shipped with the component so consumers need no extra CSS or Tailwind config. */
export const AnimationStyles = () => <style data-calendar-animations>{CSS}</style>;
