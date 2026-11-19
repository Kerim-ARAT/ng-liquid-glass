/** One choice of an `lg-segment` or `lg-select`. */
export interface LgOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}
