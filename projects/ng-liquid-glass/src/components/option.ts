/** One choice of an `lg-segment` or `lg-select`. */
export interface LgOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  /**
   * SVG path data in a 24 by 24 box, drawn as a stroked icon above the label.
   * `lg-segment` shows it, which turns the segment into a tab bar.
   */
  icon?: string;
}
