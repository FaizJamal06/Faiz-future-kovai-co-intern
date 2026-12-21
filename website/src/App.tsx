import React, { useEffect, useState } from 'react';
import projectData from './data/projectData.json';
import decisionsData from './data/decisions.json';
import type { DecisionCategory, FigureInfo } from './types';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { OverviewSection } from './components/OverviewSection';
import { CleaningSection } from './components/CleaningSection';
import { EdaSection } from './components/EdaSection';
import { MethodologySection } from './components/MethodologySection';
import { BacktestSection } from './components/BacktestSection';
import { DailyForecastSection } from './components/DailyForecastSection';
import { HourlyForecastSection } from './components/HourlyForecastSection';
import { LimitationsSection } from './components/LimitationsSection';
import { SummarySection } from './components/SummarySection';
import { FigureModal } from './components/FigureModal';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [modalFigure, setModalFigure] = useState<FigureInfo | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <>
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main>
        <HeroSection
          recentDaily={projectData.recentDaily}
          forecastDaily={projectData.forecastDaily}
        />

        <OverviewSection />

        <CleaningSection
          cleaning={projectData.cleaning}
          onOpenFigure={setModalFigure}
        />

        <EdaSection
          dailyTrend={projectData.dailyTrend}
          summerPeaks={projectData.summerPeaks}
          commuter={projectData.commuter}
          seasonality={projectData.seasonality}
          yoy={projectData.yoy}
          counterChange={projectData.counterChange}
          holidays={projectData.holidays}
          sidewalks={projectData.sidewalks}
          variability={projectData.variability}
          onOpenFigure={setModalFigure}
        />

        <MethodologySection />

        <BacktestSection
          backtest={projectData.backtest}
          onOpenFigure={setModalFigure}
        />

        <DailyForecastSection
          recentDaily={projectData.recentDaily}
          forecastDaily={projectData.forecastDaily}
          coverageTable={projectData.backtest.coverageTable}
          onOpenFigure={setModalFigure}
        />

        <HourlyForecastSection
          hourlyForecast={projectData.hourlyForecast}
          onOpenFigure={setModalFigure}
        />

        <LimitationsSection decisions={decisionsData as DecisionCategory[]} />

        <SummarySection />
      </main>

      <FigureModal figure={modalFigure} onClose={() => setModalFigure(null)} />
    </>
  );
};

export default App;
