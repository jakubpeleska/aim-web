import cv from "@techstark/opencv-js";

import type { EffectParamsMap } from "@types";

export function applyBrightness(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["brightness"],
) {
  src.convertTo(dst, -1, 1, params.brightness);
}

export function applyContrast(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["contrast"],
) {
  src.convertTo(dst, -1, params.contrast, 0);
}

export function applyMonochrome(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["monochrome"],
) {
  cv.cvtColor(src, dst, cv.COLOR_RGBA2GRAY);
  cv.threshold(dst, dst, params.threshold, 255, cv.THRESH_BINARY);
  cv.cvtColor(dst, dst, cv.COLOR_GRAY2RGBA);
}

export function applyGaussianBlur(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["blur_gaussian"],
) {
  let size = Math.floor(params.ksize);
  if (size % 2 === 0) size += 1;
  const ksize = new cv.Size(size, size);
  cv.GaussianBlur(
    src,
    dst,
    ksize,
    params.sigmaX,
    params.sigmaY,
    cv.BORDER_DEFAULT,
  );
}

export function applyBilateralBlur(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["blur_bilateral"],
) {
  const rgb = new cv.Mat();
  cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);
  const rgbResult = new cv.Mat();
  cv.bilateralFilter(
    rgb,
    rgbResult,
    params.ksize,
    params.sigmaColor,
    params.sigmaSpace,
  );
  cv.cvtColor(rgbResult, dst, cv.COLOR_RGB2RGBA);
  rgb.delete();
  rgbResult.delete();
}

export function applySobelGrad(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["sobel_grad"],
) {
  const [temp1, temp2, gradX, gradY] = [
    new cv.Mat(),
    new cv.Mat(),
    new cv.Mat(),
    new cv.Mat(),
  ];

  const gradCol = cv.CV_64F;
  const kernelSize = params.ksize;

  cv.cvtColor(src, temp1, cv.COLOR_RGB2GRAY, 0);
  cv.Sobel(temp1, gradX, gradCol, 1, 0, kernelSize, 1, 0, cv.BORDER_DEFAULT);
  cv.Sobel(temp1, gradY, gradCol, 0, 1, kernelSize, 1, 0, cv.BORDER_DEFAULT);

  cv.magnitude(gradX, gradY, temp1);

  cv.convertScaleAbs(temp1, temp2);
  cv.cvtColor(temp2, dst, cv.COLOR_GRAY2RGBA);

  temp1.delete();
  temp2.delete();
  gradX.delete();
  gradY.delete();
}

export function applyCannyEdges(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["canny_edges"],
) {
  const gray = new cv.Mat();
  const edges = new cv.Mat();

  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
  cv.Canny(gray, edges, params.threshold1, params.threshold2);
  cv.cvtColor(edges, dst, cv.COLOR_GRAY2RGBA);

  gray.delete();
  edges.delete();
}

export function applyDithering(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["dithering"],
) {
  const method = params.method || "ordered";

  const gray = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

  src.copyTo(dst);

  const width = src.cols;
  const height = src.rows;
  const channels = src.channels();

  const srcData = gray.data;
  const dstData = dst.data;

  if (method === "random") {
    for (let i = 0; i < width * height; i++) {
      const grayVal = srcData[i];
      const threshold = Math.random() * 255;
      const newColor = grayVal > threshold ? 255 : 0;
      const dstIdx = i * channels;
      dstData[dstIdx] = newColor;
      dstData[dstIdx + 1] = newColor;
      dstData[dstIdx + 2] = newColor;
    }
  } else if (method === "floyd_steinberg") {
    const floatBuffer = new Float32Array(width * height);
    for (let i = 0; i < width * height; i++) {
      floatBuffer[i] = srcData[i];
    }

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const oldPixel = floatBuffer[idx];
        const newPixel = oldPixel > 127 ? 255 : 0;

        const dstIdx = idx * channels;
        dstData[dstIdx] = newPixel;
        dstData[dstIdx + 1] = newPixel;
        dstData[dstIdx + 2] = newPixel;

        const quantError = oldPixel - newPixel;

        if (x + 1 < width) floatBuffer[idx + 1] += (quantError * 7) / 16;
        if (y + 1 < height) {
          if (x - 1 >= 0) floatBuffer[idx + width - 1] += (quantError * 3) / 16;
          floatBuffer[idx + width] += (quantError * 5) / 16;
          if (x + 1 < width)
            floatBuffer[idx + width + 1] += (quantError * 1) / 16;
        }
      }
    }
  } else {
    // ordered / default
    const bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const grayVal = srcData[idx];
        const threshold = bayer[y % 4][x % 4] * 16;
        const newColor = grayVal > threshold ? 255 : 0;
        const dstIdx = idx * channels;
        dstData[dstIdx] = newColor;
        dstData[dstIdx + 1] = newColor;
        dstData[dstIdx + 2] = newColor;
      }
    }
  }

  gray.delete();
}

function randomNormal(mean: number, stdDev: number): number {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random(); // Converting [0,1) to (0,1)
  while (v === 0) v = Math.random();
  return (
    mean + stdDev * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  );
}

export function applyDotDithering(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["dot_dithering"],
) {
  const cellSize = params.cellSize || 8;
  const dotRadius = params.dotRadius || 3;
  const placement = params.placement || "center";

  const gray = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

  // Determine grid dimensions
  const gridWidth = Math.floor(src.cols / cellSize);
  const gridHeight = Math.floor(src.rows / cellSize);

  // Minimum size check to prevent crashes
  if (gridWidth <= 0 || gridHeight <= 0) {
    gray.delete();
    src.copyTo(dst);
    return;
  }

  // Resize gray to grid size
  const smallGray = new cv.Mat();
  cv.resize(
    gray,
    smallGray,
    new cv.Size(gridWidth, gridHeight),
    0,
    0,
    cv.INTER_AREA,
  );

  // Apply Floyd-Steinberg to smallGray
  const floatBuffer = new Float32Array(gridWidth * gridHeight);
  const smallData = smallGray.data;
  for (let i = 0; i < gridWidth * gridHeight; i++) {
    floatBuffer[i] = smallData[i];
  }

  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const idx = y * gridWidth + x;
      const oldPixel = floatBuffer[idx];
      const newPixel = oldPixel > 127 ? 255 : 0;
      floatBuffer[idx] = newPixel; // Store back the quantized value

      const quantError = oldPixel - newPixel;

      if (x + 1 < gridWidth) floatBuffer[idx + 1] += (quantError * 7) / 16;
      if (y + 1 < gridHeight) {
        if (x - 1 >= 0)
          floatBuffer[idx + gridWidth - 1] += (quantError * 3) / 16;
        floatBuffer[idx + gridWidth] += (quantError * 5) / 16;
        if (x + 1 < gridWidth)
          floatBuffer[idx + gridWidth + 1] += (quantError * 1) / 16;
      }
    }
  }

  // Create white background on dst
  dst.create(src.rows, src.cols, src.type());
  dst.setTo(new cv.Scalar(255, 255, 255, 255));

  const blackScalar = new cv.Scalar(0, 0, 0, 255);

  // Draw circles based on small image
  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const isWhite = floatBuffer[y * gridWidth + x] > 127;
      if (!isWhite) {
        let offsetX = 0;
        let offsetY = 0;

        switch (placement) {
          case "uniform":
            offsetX = (Math.random() - 0.5) * cellSize;
            offsetY = (Math.random() - 0.5) * cellSize;
            break;
          case "normal": {
            offsetX = randomNormal(0, cellSize / 6);
            offsetY = randomNormal(0, cellSize / 6);
            const halfCell = cellSize / 2;
            offsetX = Math.max(-halfCell, Math.min(offsetX, halfCell));
            offsetY = Math.max(-halfCell, Math.min(offsetY, halfCell));
            break;
          }
        }

        const centerX = Math.floor(x * cellSize + cellSize / 2 + offsetX);
        const centerY = Math.floor(y * cellSize + cellSize / 2 + offsetY);

        cv.circle(
          dst,
          new cv.Point(centerX, centerY),
          dotRadius,
          blackScalar,
          -1,
          cv.LINE_AA,
        );
      }
    }
  }

  gray.delete();
  smallGray.delete();
}

export function applyColorQuantization(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["color_quantization"],
) {
  const K = params.colors;

  const rgb = new cv.Mat();
  cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);

  // Convert to 32F
  const floatRgb = new cv.Mat();
  rgb.convertTo(floatRgb, cv.CV_32F);

  // Wrap the Float32Array into an N x 1 matrix with 3 channels
  const totalPixels = src.rows * src.cols;
  const samples = cv.matFromArray(
    totalPixels,
    1,
    cv.CV_32FC3,
    floatRgb.data32F,
  );

  const labels = new cv.Mat();
  const centers = new cv.Mat();

  const termCriteria = new cv.TermCriteria(
    cv.TermCriteria_EPS + cv.TermCriteria_MAX_ITER,
    10, // max iterations
    1.0, // epsilon
  );

  cv.kmeans(
    samples,
    K,
    labels,
    termCriteria,
    1, // attempts
    2, // KMEANS_PP_CENTERS
    centers,
  );

  const labelsData = labels.data32S;
  const centersData = centers.data32F;

  src.copyTo(dst);
  const dstData = dst.data;

  for (let i = 0; i < totalPixels; i++) {
    const clusterIdx = labelsData[i];
    dstData[i * 4] = Math.round(centersData[clusterIdx * 3]);
    dstData[i * 4 + 1] = Math.round(centersData[clusterIdx * 3 + 1]);
    dstData[i * 4 + 2] = Math.round(centersData[clusterIdx * 3 + 2]);
    // alpha is unmodified
  }

  rgb.delete();
  floatRgb.delete();
  samples.delete();
  labels.delete();
  centers.delete();
}

export function applyColorInvert(src: cv.Mat, dst: cv.Mat) {
  if (src.channels() === 4) {
    const channels = new cv.MatVector();
    cv.split(src, channels);

    const r = channels.get(0);
    const g = channels.get(1);
    const b = channels.get(2);

    cv.bitwise_not(r, r);
    cv.bitwise_not(g, g);
    cv.bitwise_not(b, b);

    cv.merge(channels, dst);

    r.delete();
    g.delete();
    b.delete();
    channels.delete();
  } else {
    cv.bitwise_not(src, dst);
  }
}

export function applyComicColorization(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["comic_color"],
) {
  // If no points provided, just copy src to dst
  if (!params || !params.points || params.points.length === 0) {
    src.copyTo(dst);
    return;
  }

  // 1. Grayscale cache (to preserve line art)
  const gray = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

  // 2. Prepare markers (CV_32SC1) initialized to 0
  const markers = new cv.Mat(src.rows, src.cols, cv.CV_32SC1, new cv.Scalar(0));

  // Set border to 1 (background)
  const bgMarkerId = 1;
  cv.rectangle(
    markers,
    new cv.Point(0, 0),
    new cv.Point(src.cols - 1, src.rows - 1),
    new cv.Scalar(bgMarkerId, 0, 0, 0),
    1, // thickness 1 = only border
    cv.LINE_8,
    0,
  );

  // Set user points
  for (let i = 0; i < params.points.length; i++) {
    const pt = params.points[i];
    const markerId = i + 2; // Unique IDs starting from 2

    cv.circle(
      markers,
      new cv.Point(pt.x, pt.y),
      params.point_size || 2,
      new cv.Scalar(markerId, 0, 0, 0),
      -1, // filled
      cv.LINE_8,
      0,
    );
  }

  // 3. Prepare 3-channel RGB image for watershed
  const rgb = new cv.Mat();
  cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);

  // 4. Run Watershed
  // cv.watershed(rgb, markers) modifies markers in place.
  // Boundaries become -1. Regions get the markerId.
  cv.watershed(rgb, markers);

  // 5. Compositing
  const numMarkers = params.points.length + 2;
  const colors = new Uint8ClampedArray(numMarkers * 3);

  // Background color (white)
  colors[bgMarkerId * 3] = 255;
  colors[bgMarkerId * 3 + 1] = 255;
  colors[bgMarkerId * 3 + 2] = 255;

  for (let i = 0; i < params.points.length; i++) {
    const c = params.points[i].color;
    colors[(i + 2) * 3] = c[0];
    colors[(i + 2) * 3 + 1] = c[1];
    colors[(i + 2) * 3 + 2] = c[2];
  }

  // Ensure dst is the right size
  dst.create(src.rows, src.cols, cv.CV_8UC4);
  const dstData = dst.data;
  const grayData = gray.data;
  const markersData = markers.data32S;

  const totalPixels = src.rows * src.cols;

  for (let i = 0; i < totalPixels; i++) {
    const markerId = markersData[i];
    const g = grayData[i];
    const dstIdx = i * 4;

    if (markerId === -1) {
      // Boundary pixel - just use original grayscale (as line art)
      dstData[dstIdx] = g;
      dstData[dstIdx + 1] = g;
      dstData[dstIdx + 2] = g;
      dstData[dstIdx + 3] = 255;
    } else if (markerId >= 1 && markerId < numMarkers) {
      // Known region: blend flat color with grayscale
      const r = colors[markerId * 3];
      const g_col = colors[markerId * 3 + 1];
      const b = colors[markerId * 3 + 2];

      // Multiply blend: (color * gray) / 255
      dstData[dstIdx] = (r * g) / 255;
      dstData[dstIdx + 1] = (g_col * g) / 255;
      dstData[dstIdx + 2] = (b * g) / 255;
      dstData[dstIdx + 3] = 255; // Fully opaque
    } else {
      // Unmarked or 0 (should not happen if watershed succeeds)
      dstData[dstIdx] = g;
      dstData[dstIdx + 1] = g;
      dstData[dstIdx + 2] = g;
      dstData[dstIdx + 3] = 255;
    }
  }

  if (params.show_points === "yes") {
    for (let i = 0; i < params.points.length; i++) {
      const pt = params.points[i];
      const c = pt.color;

      const ptSize = params.point_size || 2;

      cv.circle(
        dst,
        new cv.Point(pt.x, pt.y),
        ptSize + 1,
        new cv.Scalar(255, 255, 255, 255),
        1,
        cv.LINE_AA,
        0,
      );
      cv.circle(
        dst,
        new cv.Point(pt.x, pt.y),
        ptSize,
        new cv.Scalar(c[0], c[1], c[2], 255),
        -1,
        cv.LINE_AA,
        0,
      );
    }
  }

  // 6. Memory Cleanup
  gray.delete();
  markers.delete();
  rgb.delete();
}

/**
 * Thickens dark lines by expanding the local minimum using a circular structural element (morphological erosion).
 */
export function applyThickenLines(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["thicken_lines"],
) {
  if (params.diameter <= 1) {
    src.copyTo(dst);
    return;
  }

  const kernelSize = Math.max(1, Math.round(params.diameter));
  const kernel = cv.getStructuringElement(
    cv.MORPH_ELLIPSE,
    new cv.Size(kernelSize, kernelSize),
  );

  cv.erode(src, dst, kernel);
  kernel.delete();
}

export function applyColorSegmentation(
  src: cv.Mat,
  dst: cv.Mat,
  params: EffectParamsMap["color_segmentation"],
) {
  // Convert to grayscale for monochromacity analysis
  const gray = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

  // Sort thresholds and keep track of original indices to match with colors
  const sortedThresholds = params.thresholds
    .map((t, i) => ({ value: Math.max(0, Math.min(255, t)), index: i }))
    .sort((a, b) => a.value - b.value);

  const sortedThresholdValues = sortedThresholds.map((t) => t.value);
  const colorMap = new Map<number, [number, number, number]>();
  sortedThresholds.forEach((t, i) => {
    colorMap.set(i, params.colors[t.index]);
  });
  // Last color maps to the last threshold's original index + 1
  const lastColorIndex = sortedThresholds.length;
  // Find the color for the last segment (after all thresholds)
  // It should be the color at index equal to the number of thresholds
  if (params.colors.length > sortedThresholds.length) {
    colorMap.set(lastColorIndex, params.colors[sortedThresholds.length]);
  }

  // Create output with same size as input
  dst.create(src.rows, src.cols, cv.CV_8UC4);
  const dstData = dst.data;
  const grayData = gray.data;

  const totalPixels = src.rows * src.cols;
  const numThresholds = sortedThresholdValues.length;

  for (let i = 0; i < totalPixels; i++) {
    const grayVal = grayData[i];
    const dstIdx = i * 4;

    // Determine which segment this pixel belongs to
    let colorIdx = numThresholds; // Default to last segment
    for (let j = 0; j < numThresholds; j++) {
      if (grayVal < sortedThresholdValues[j]) {
        colorIdx = j;
        break;
      }
    }

    const color = colorMap.get(colorIdx) || [128, 128, 128];
    dstData[dstIdx] = color[0]; // R
    dstData[dstIdx + 1] = color[1]; // G
    dstData[dstIdx + 2] = color[2]; // B
    dstData[dstIdx + 3] = 255; // A
  }

  gray.delete();
}
