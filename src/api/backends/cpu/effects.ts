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
  let u = 0, v = 0;
  while (u === 0) u = Math.random(); // Converting [0,1) to (0,1)
  while (v === 0) v = Math.random();
  return mean + stdDev * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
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
  cv.resize(gray, smallGray, new cv.Size(gridWidth, gridHeight), 0, 0, cv.INTER_AREA);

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
        if (x - 1 >= 0) floatBuffer[idx + gridWidth - 1] += (quantError * 3) / 16;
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
          cv.LINE_AA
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
