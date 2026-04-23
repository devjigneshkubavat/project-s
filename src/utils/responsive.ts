import {Dimensions, PixelRatio} from 'react-native';

const {width: WINDOW_WIDTH, height: WINDOW_HEIGHT} = Dimensions.get('window');

/** Design reference (e.g. iPhone X width) */
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

function scaleSize(size: number, base: number, dimension: number): number {
  return PixelRatio.roundToNearestPixel((dimension / base) * size);
}

/** Scale by screen width */
export function wp(percentage: number): number {
  return PixelRatio.roundToNearestPixel((WINDOW_WIDTH * percentage) / 100);
}

/** Scale by screen height */
export function hp(percentage: number): number {
  return PixelRatio.roundToNearestPixel((WINDOW_HEIGHT * percentage) / 100);
}

/** Font / icon size scaled to width */
export function rf(size: number): number {
  return scaleSize(size, BASE_WIDTH, WINDOW_WIDTH);
}

/** Horizontal spacing from design px */
export function hs(designPx: number): number {
  return scaleSize(designPx, BASE_WIDTH, WINDOW_WIDTH);
}

/** Vertical spacing from design px */
export function vs(designPx: number): number {
  return scaleSize(designPx, BASE_HEIGHT, WINDOW_HEIGHT);
}

export const SCREEN = {
  width: WINDOW_WIDTH,
  height: WINDOW_HEIGHT,
} as const;
