import { useState, type ChangeEvent } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardMedia,
  Link,
  TextField,
  Typography,
} from '@mui/material';


import Heatmap, { type HeatmapProps } from './components/Heatmap';
import LineChart, { type LineChartProps } from './components/LineChart';
import Plate from './components/Plate';
import type { CalcParams } from './common/types';
import { calc } from './common/helpers';
import equationImg from './assets/equation.png';
import styles from './App.module.css';

const INITIAL_PARAMS: CalcParams = {
  L: 0.1,
  λ: 46.0,
  ρ: 7800.0,
  c: 460.0,
  T0: 20.0,
  Tleft: 300.0,
  Tright: 100.0,
  timeEnd: 60.0,
  Nl: 20,
  Nt: 10,
};

const INPUT_FIELDS: Array<{ key: keyof CalcParams; label: string }> = [
  { key: 'L', label: 'Plate length: L(m)' },
  { key: 'λ', label: 'Thermal conductivity coefficient: λ (W/(m·°C))' },
  { key: 'ρ', label: 'Material density: ρ (kg/m³)' },
  { key: 'c', label: 'Specific heat capacity: c(J/(kg·°C))' },
  { key: 'T0', label: 'Temperature: T0 (°C)' },
  { key: 'Tleft', label: 'Temperature: Tleft (°C)' },
  { key: 'Tright', label: 'Temperature: Tright (°C)' },
  { key: 'timeEnd', label: 'Time (sec)' },
  { key: 'Nl', label: 'Number of grid nodes in space from Length: Nl' },
  { key: 'Nt', label: 'Number of time steps: Nt' },
];

interface ChartData {
  heatmap: HeatmapProps;
  lineChart: LineChartProps;
}

function App() {
  const [calcParams, setCalcParams] = useState<CalcParams>(INITIAL_PARAMS);
  const [chartData, setChartData] = useState<ChartData | null>(null);

  const handleParamChange =
    (key: keyof CalcParams) => (e: ChangeEvent<HTMLInputElement>) => {
      setCalcParams((prev) => ({
        ...prev,
        [key]: Number(e.target.value),
      }));
    };

  const handleCalculate = () => {
    const { h, τ, values } = calc(calcParams);
    const xAxis = Array.from(
      { length: calcParams.Nl },
      (_, index) => `${(index * h).toFixed(4)}m`
    );
    const yAxis = Array.from(
      { length: calcParams.Nt + 1 },
      (_, index) => `${(index * τ).toFixed(2)}s`
    );

    setChartData({
      heatmap: { xAxis, yAxis, values },
      lineChart: { xAxis, τ, values },
    });
  };

  return (
    <div className={styles.container}>
      <Card variant="outlined" className={styles.infoCard}>
        <CardContent>
          <Typography variant="h4" component="h1">
            Finite difference method
          </Typography>
          <Typography
            variant="h5"
            component="h2"
            className={styles.subtitle}
          >
            Calculation One-Dimensional Heat Conduction Equation
          </Typography>

          <CardMedia
            component="img"
            height="80"
            image={equationImg}
            alt="One-Dimensional Heat Conduction Equation"
            sx={{
              width: '100%',
              objectFit: 'contain'
            }}
          />

          <Typography
            variant="body1"
            component="p"
            className={styles.subtitle}
          >
            Heat transfer through an infinite flat plate or an insulated rod is
            analyzed (Fig. 1). A constant temperature Tleft is maintained at one
            boundary of the plate, while a temperature Tright is maintained at
            the other. The initial temperature is T0, and there are no internal
            heat sources within the plate.
          </Typography>
        </CardContent>
      </Card>

      <div className={styles.controlsWrapper}>
        <div className={styles.inputsGrid}>
          {INPUT_FIELDS.map(({ key, label }) => (
            <TextField
              key={key}
              type="number"
              label={label}
              value={calcParams[key]}
              onChange={handleParamChange(key)}
              className={styles.inputField}
            />
          ))}
        </div>

        <div className={styles.plateWrapper}>
          <Plate
            Tleft={calcParams.Tleft}
            Tright={calcParams.Tright}
            L={calcParams.L}
          />
        </div>
      </div>

      <Button
        variant="outlined"
        className={styles.startButton}
        onClick={handleCalculate}
      >
        START
      </Button>

      {chartData && (
        <>
          <LineChart {...chartData.lineChart} />
          <Heatmap {...chartData.heatmap} />
        </>
      )}

      <Link
        href="https://github.com/vladimir-n0691/FDM"
        rel="noopener noreferrer"
        underline="hover"
      >
        <span>GitHub repository</span>
      </Link>

      <Link
        href="https://www.linkedin.com/in/vnikitin91"
        rel="noopener noreferrer"
        underline="hover"
      >
        <span>LinkedIn</span>
      </Link>
    </div>
  );
}

export default App;
