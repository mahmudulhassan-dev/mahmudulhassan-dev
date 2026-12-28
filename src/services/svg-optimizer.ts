import { optimize } from 'svgo';

export function optimizeSvg(svg: string): string {
  const result = optimize(svg, {
    multipass: true,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            removeTitle: false,
            removeDesc: false,
            removeViewBox: false,
            cleanupIds: false,
            minifyStyles: false,
            inlineStyles: false,
          },
        },
      },
    ],
  });
  return result.data;
}
