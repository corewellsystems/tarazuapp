import { Image } from "expo-image";
import { View } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { useTranslations } from "use-intl";
import { logoBox, logoColors, markBox, markShapes, nameShapes } from "@/lib/logo-shapes";
import { pivot, scaleTilt } from "@/logic/scale-tilt";
import { T } from "./text";

const shape = (box: string) => {
  const [, , width, height] = box.split(" ").map(Number) as [number, number, number, number];
  return width / height;
};

/** The scale with the name beside it. */
export function Logo({ height = 34 }: { height?: number }) {
  const t = useTranslations("Common");
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t("name")}>
      <Svg viewBox={logoBox} height={height} width={height * shape(logoBox)}>
        <Path d={markShapes.stand + markShapes.beam} fill={logoColors.ink} />
        <Path d={markShapes.leftPan + markShapes.rightPan} fill={logoColors.brass} />
        <Tick />
        <Path d={nameShapes.tarazu} fill={logoColors.ink} />
        <Path d={nameShapes.app} fill={logoColors.brass} />
      </Svg>
    </View>
  );
}

function Tick() {
  return (
    <>
      <Path d={markShapes.tickBack} fill={logoColors.tickBack} />
      <Path d={markShapes.tickFold} fill={logoColors.tickFold} />
      <Path d={markShapes.tick} fill={logoColors.brass} />
    </>
  );
}

/** The logo's scale, at work: level, with its tick, only when the bill is fully paid. */
export function BalanceBeam({ total, paid, width = 110 }: { total: number; paid: number; width?: number }) {
  const { isPaid, angle, inward, drop } = scaleTilt(total, paid);
  return (
    <Svg viewBox={markBox} width={width} height={width / shape(markBox)}>
      <Path d={markShapes.stand} fill={logoColors.ink} />
      {!isPaid && <Path d={markShapes.post} fill={logoColors.ink} />}
      <G rotation={angle} originX={pivot.x} originY={pivot.y}>
        <Path d={markShapes.beam} fill={logoColors.ink} />
      </G>
      <G x={inward} y={-drop}>
        <Path d={markShapes.leftPan} fill={logoColors.brass} />
        {!isPaid && (
          <G x={-375}>
            <Path d={markShapes.rightPan} fill={logoColors.brass} />
          </G>
        )}
      </G>
      <G x={-inward} y={drop}>
        <Path d={markShapes.rightPan} fill={logoColors.brass} />
      </G>
      {isPaid && <Tick />}
    </Svg>
  );
}

export function PoweredBy() {
  const t = useTranslations("Common");
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12 }}>
      <Image source={require("../../assets/corewell-mark.png")} style={{ width: 20, height: 20 }} contentFit="contain" />
      <T size={13} tone="soft">
        {t("poweredBy")}
      </T>
    </View>
  );
}
