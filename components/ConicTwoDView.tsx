import React, { useMemo } from 'react';
import { ConicState, CONE_HEIGHT, CONE_RADIUS } from '../types';

interface Props {
  state: ConicState;
}

export const ConicTwoDView: React.FC<Props> = ({ state }) => {
  const { paths, eccentricityDisplay, viewBox } = useMemo(() => {
    const angleRad = (state.angle * Math.PI) / 180;
    
    // Cone setup: x^2 + z^2 = m^2 * y^2
    const m = CONE_RADIUS / CONE_HEIGHT; // 0.5
    
    // Plane setup in World Space:
    // y = offset - v * sinA
    // z = hOffset + v * cosA
    // x = u
    // Substiting into Cone Eq: u^2 = m^2*y^2 - z^2
    // This results in quadratic: u^2 = A*v^2 + B*v + C

    const sinA = Math.sin(angleRad);
    const cosA = Math.cos(angleRad);
    const off = state.offset;
    const hOff = state.horizontalOffset;

    const A = (m * m * sinA * sinA) - (cosA * cosA);
    const B = -2 * ((m * m * off * sinA) + (hOff * cosA));
    const C = (m * m * off * off) - (hOff * hOff);

    // --- 1. Find Critical Points for Sampling ---
    const criticalVs: number[] = [];
    const planeHalfSize = 7; 

    // A) Roots of Quadratic (u=0)
    if (Math.abs(A) > 1e-9) {
        const delta = B * B - 4 * A * C;
        if (delta >= 0) {
            criticalVs.push((-B - Math.sqrt(delta)) / (2 * A));
            criticalVs.push((-B + Math.sqrt(delta)) / (2 * A));
        }
        criticalVs.push(-B / (2 * A)); // Vertex
    } else if (Math.abs(B) > 1e-9) {
        criticalVs.push(-C / B);
    }

    // B) Physical Cone Intersections (y = +/- 4)
    if (Math.abs(sinA) > 1e-9) {
        criticalVs.push((off - 4) / sinA);
        criticalVs.push((off + 4) / sinA);
        criticalVs.push((off - (-4)) / sinA);
        criticalVs.push((off + (-4)) / sinA);
    }

    // C) Plane Geometry Bounds
    criticalVs.push(-planeHalfSize, planeHalfSize);


    // --- 2. Create Dense Sampling Array ---
    const scanVs = new Set<number>();
    criticalVs.forEach(v => {
        if (v >= -planeHalfSize - 0.001 && v <= planeHalfSize + 0.001) {
            scanVs.add(v);
        }
    });

    // Add uniform fill with HIGH RESOLUTION step for smooth circles
    const step = 0.02; 
    for (let v = -planeHalfSize; v <= planeHalfSize; v += step) {
        scanVs.add(v);
    }

    const sortedVs = Array.from(scanVs).sort((a, b) => a - b);


    // --- 3. Calculate Points & Group into Segments ---
    const segments: {u: number, v: number}[][] = [];
    let currentSegment: {u: number, v: number}[] = [];

    sortedVs.forEach(v => {
        const y = off - v * sinA;
        if (Math.abs(y) > 4.001) {
            if (currentSegment.length > 0) {
                segments.push(currentSegment);
                currentSegment = [];
            }
            return; 
        }

        const val = A * v * v + B * v + C;
        
        if (val >= -1e-6) { 
            const u = Math.sqrt(Math.max(0, val));
            currentSegment.push({ u, v });
        } else {
            if (currentSegment.length > 0) {
                segments.push(currentSegment);
                currentSegment = [];
            }
        }
    });
    if (currentSegment.length > 0) segments.push(currentSegment);


    // --- 4. Calculate Bounding Box for Auto-Scale ---
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    let hasPoints = false;

    segments.forEach(seg => {
        seg.forEach(p => {
            hasPoints = true;
            if (p.u > maxU) maxU = p.u;
            if (-p.u < minU) minU = -p.u;
            if (p.v < minV) minV = p.v;
            if (p.v > maxV) maxV = p.v;
        });
    });

    if (!hasPoints) {
        minU = -2; maxU = 2; minV = -2; maxV = 2;
    }

    const width = maxU - minU;
    const height = maxV - minV;
    const padX = Math.max(width * 0.2, 1);
    const padY = Math.max(height * 0.2, 1);

    const vbMinX = minU - padX;
    const vbMinY = -(maxV) - padY;
    const vbWidth = width + 2 * padX;
    const vbHeight = height + 2 * padY;


    // --- 5. Generate Path Strings ---
    const pathStrings = segments.map(seg => {
        if (seg.length < 2) return '';

        // Check if the bottom of this segment is a "Root" (Vertex) or a "Boundary" (Cut)
        // If u is tiny, it's a root (curve turns around). If u is large, it's a boundary.
        const isBottomRoot = seg[0].u < 0.01;

        // Trace Left Side (Top -> Bottom)
        // Start from the end of the array (Top of view)
        let d = `M ${(-seg[seg.length - 1].u).toFixed(3)} ${(-seg[seg.length - 1].v).toFixed(3)}`;
        
        // Iterate down to 0
        for (let i = seg.length - 2; i >= 0; i--) {
            d += ` L ${(-seg[i].u).toFixed(3)} ${(-seg[i].v).toFixed(3)}`;
        }

        // Connect to Right Side
        if (isBottomRoot) {
             // Continuous turn: Simply draw up the right side
             for (let i = 0; i < seg.length; i++) {
                 d += ` L ${seg[i].u.toFixed(3)} ${(-seg[i].v).toFixed(3)}`;
             }
        } else {
             // Open Bottom: Lift pen and move to Right Bottom
             d += ` M ${seg[0].u.toFixed(3)} ${(-seg[0].v).toFixed(3)}`;
             // Draw up to Right Top
             for (let i = 1; i < seg.length; i++) {
                 d += ` L ${seg[i].u.toFixed(3)} ${(-seg[i].v).toFixed(3)}`;
             }
        }
        
        // We do NOT add 'Z', keeping the top open for hyperbolas/parabolas
        return d;
    });

    const coneAngle = Math.atan(CONE_RADIUS/CONE_HEIGHT);
    const eVal = Math.sin(angleRad) / Math.cos(coneAngle);

    return {
      paths: pathStrings,
      eccentricityDisplay: eVal.toFixed(2),
      viewBox: `${vbMinX.toFixed(2)} ${vbMinY.toFixed(2)} ${vbWidth.toFixed(2)} ${vbHeight.toFixed(2)}`,
    };

  }, [state.angle, state.offset, state.horizontalOffset]);

  return (
    <div className="w-full aspect-square bg-slate-900 rounded-lg border border-slate-700 relative overflow-hidden group">
      
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 pointer-events-none opacity-20">
        {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="border-r border-b border-slate-400"></div>
        ))}
      </div>
      
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
        <div className="w-full h-px bg-white"></div>
        <div className="h-full w-px bg-white absolute"></div>
      </div>

      <svg 
        viewBox={viewBox} 
        className="w-full h-full p-4 transition-all duration-500 ease-out" 
        preserveAspectRatio="xMidYMid meet"
      >
        {paths.map((d, i) => (
           d && (
            <path 
                key={i}
                d={d} 
                stroke="#22d3ee" 
                strokeWidth={viewBox.split(' ')[2] ? parseFloat(viewBox.split(' ')[2]) * 0.015 : 0.1} 
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
           )
        ))}
      </svg>
      
      <div className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-500 bg-black/60 px-2 py-1 rounded backdrop-blur-sm">
        e ≈ {eccentricityDisplay}
      </div>
      
      <div className="absolute top-2 left-2 text-xs font-bold text-slate-300 bg-black/60 px-2 py-1 rounded border border-slate-700 backdrop-blur-sm">
        2D 坐标视图 (截面)
      </div>
    </div>
  );
};