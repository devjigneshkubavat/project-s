import type {PropsWithChildren} from 'react';
import {StyleSheet, View} from 'react-native';

type Props = PropsWithChildren<{
  /** When false, children are not wrapped in flex:1 (default true) */
  fill?: boolean;
}>;

export function ScreenContainer({children, fill = true}: Props) {
  return <View style={fill ? styles.fill : undefined}>{children}</View>;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
