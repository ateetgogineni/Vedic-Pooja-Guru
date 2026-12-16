import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { ART, type ArtName } from '@/constants/art';

type Props = {
  name: ArtName;
  /** Square size in dp; the image keeps its aspect ratio inside it. */
  size?: number;
  style?: StyleProp<ImageStyle>;
};

/** Production illustration with a transparent background. */
export function Art({ name, size = 96, style }: Props) {
  return <Image source={ART[name]} style={[{ width: size, height: size }, style]} resizeMode="contain" accessibilityIgnoresInvertColors />;
}
