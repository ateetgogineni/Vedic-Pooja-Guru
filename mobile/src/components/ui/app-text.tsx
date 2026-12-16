import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { type ColorRole, fontFile, fontRoleOf, Type } from '@/constants/theme';
import { useAppTheme } from '@/lib/theme-context';

type Variant = keyof typeof Type;

type Props = TextProps & {
  variant?: Variant;
  color?: ColorRole;
  center?: boolean;
};

const TELUGU = /[ఀ-౿]/;

function containsTelugu(node: ReactNode): boolean {
  let found = false;
  Children.forEach(node, (child) => {
    if (found) return;
    if (typeof child === 'string') found = TELUGU.test(child);
    else if (child && typeof child === 'object' && 'props' in child) found = containsTelugu((child as { props: { children?: ReactNode } }).props.children);
  });
  return found;
}

export function AppText({ variant = 'bodyMd', color = 'onSurface', center, style, children, ...rest }: Props) {
  const { colors } = useAppTheme();
  const flat: TextStyle = StyleSheet.flatten<TextStyle>([Type[variant] as TextStyle, { color: colors[color] }, center ? { textAlign: 'center' } : null, style]);
  // Custom fonts ship one file per weight: pick the file for this role, weight
  // and script, and drop fontWeight so the platform doesn't fake-bold it.
  const { fontWeight, fontFamily, ...resolved } = flat;
  const family = fontFile(fontRoleOf(fontFamily), fontWeight, containsTelugu(children));
  return (
    <Text style={[resolved, { fontFamily: family, fontWeight: 'normal' }]} {...rest}>
      {children}
    </Text>
  );
}
