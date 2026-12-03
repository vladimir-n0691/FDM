import { useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';
import type { ApexAxisChartSeries, ApexOptions } from 'apexcharts';
import { getMinMax, getTemperatureRanges } from '../common/helpers';
import styles from './Heatmap.module.css';

export interface HeatmapProps {
  xAxis: string[];
  yAxis: string[];
  values: number[][];
}

const COLOR_STEPS = 20;

export default function Heatmap({ xAxis, yAxis, values }: HeatmapProps) {
  const options = useMemo<ApexOptions>(() => {
    const { min, max } = getMinMax(values);

    return {
      chart: {
        toolbar: { show: false },
        width: '100%',
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        position: 'bottom',
      },
      plotOptions: {
        heatmap: {
          distributed: true,
          colorScale: {
            ranges: getTemperatureRanges(min, max, COLOR_STEPS),
            gradientLegend: {
              enabled: true,
              thickness: 12,
              showHoverValue: true,
            },
          },
        },
      },
      xaxis: {
        categories: xAxis,
      },
      title: {
        text: 'Temperature distribution Heatmap across the plate thickness and time',
        align: 'left',
      },
    };
  }, [xAxis, values]);

  const series = useMemo<ApexAxisChartSeries>(
    () =>
      values.map((row, timeIndex) => ({
        name: yAxis[timeIndex] ?? '',
        data: row.map((value, colIndex) => ({
          x: xAxis[colIndex] ?? '',
          y: value,
        })),
      })),
    [values, xAxis, yAxis]
  );

  return (
    <div className={styles.container}>
      <ReactApexChart
        options={options}
        series={series}
        type="heatmap"
        height={300}
        width="100%"
      />
    </div>
  );
}
