import "react-native-svg";

declare module "react-native-svg" {
  interface SvgProps {
    /** The icon package passes it on, for tools this app does not use. */
    className?: string;
  }
}
