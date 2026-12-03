import { useMemo, useState } from 'react';
import type { ApexAxisChartSeries, ApexOptions } from 'apexcharts';
import ReactApexChart from 'react-apexcharts';
import { Slider } from '@mui/material';
import styles from './LineChart.module.css';

export interface LineChartProps {
  xAxis: string[];
  τ: number;
  values: number[][];
}

const AXIS_TITLE_STYLE = {
  color: '#373d3f',
  fontSize: '14px',
  fontWeight: 600,
};

export default function LineChart({ xAxis, τ, values }: LineChartProps) {
  const [timeIndex, setTimeIndex] = useState<number>(values.length - 1);

  const safeIndex = Math.min(timeIndex, Math.max(0, values.length - 1));

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        type: 'line',
        toolbar: { show: false },
      },
      xaxis: {
        categories: xAxis,
        title: {
          text: 'L (m)',
          style: AXIS_TITLE_STYLE,
        },
      },
      title: {
        text: 'Temperature distribution across the plate thickness at time t',
        align: 'left',
      },
      yaxis: {
        title: {
          text: 'Temperature (°C)',
          style: AXIS_TITLE_STYLE,
        },
        labels: {
          style: {
            colors: '#666',
            fontSize: '12px',
          },
          formatter: (value: number): string => `${value.toFixed(0)}°C`,
        },
      },
    }),
    [xAxis]
  );

  const series = useMemo<ApexAxisChartSeries>(() => {
    const currentStepData = values[safeIndex] ?? [];
    return [
      {
        name: 'T (°C)',
        data: currentStepData.map((val) => Math.round(val)),
      },
    ];
  }, [values, safeIndex]);

  const marks = useMemo(
    () =>
      values.map((_, index) => ({
        value: index,
        label: `${Number((index * τ).toFixed(2))}s`,
      })),
    [values, τ]
  );

  const handleSliderChange = (_: Event, newValue: number | number[]) => {
    if (typeof newValue === 'number') {
      setTimeIndex(newValue);
    }
  };

  return (
    <div className={styles.container}>
      <ReactApexChart
        options={options}
        series={series}
        type="line"
        height={350}
      />
      <Slider
        className={styles.slider}
        value={safeIndex}
        onChange={handleSliderChange}
        marks={marks}
        min={0}
        max={Math.max(0, values.length - 1)}
        step={1}
      />
    </div>
  );
}
