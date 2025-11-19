export enum ConicType {
  CIRCLE = 'Circle',
  ELLIPSE = 'Ellipse',
  PARABOLA = 'Parabola',
  HYPERBOLA = 'Hyperbola'
}

export const ConicTypeCN: Record<ConicType, string> = {
  [ConicType.CIRCLE]: '圆 (Circle)',
  [ConicType.ELLIPSE]: '椭圆 (Ellipse)',
  [ConicType.PARABOLA]: '抛物线 (Parabola)',
  [ConicType.HYPERBOLA]: '双曲线 (Hyperbola)'
};

export interface ConicState {
  angle: number; // In degrees, rotation around X axis
  offset: number; // Vertical offset (Y axis)
  horizontalOffset: number; // New: Horizontal offset (Z axis)
  type: ConicType;
}

export interface GeminiResponse {
  title: string;
  explanation: string;
  realWorldExample: string;
  equation: string;
}

// Cone dimensions
export const CONE_HEIGHT = 4;
export const CONE_RADIUS = 2;
// The angle of the cone side relative to the horizontal plane.
// tan(theta) = height / radius = 4 / 2 = 2.
// theta = atan(2) approx 63.43 degrees.
export const CONE_SLOPE_DEG = (Math.atan(CONE_HEIGHT / CONE_RADIUS) * 180) / Math.PI;
export const CONE_SLOPE_RAD = Math.atan(CONE_HEIGHT / CONE_RADIUS);
