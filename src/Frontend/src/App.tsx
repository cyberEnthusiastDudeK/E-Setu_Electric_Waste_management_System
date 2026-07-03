import React, { useState } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  Container,
  Box,
  Tabs,
  Tab,
  Paper
} from '@mui/material';
import {
  LayoutDashboard,
  Boxes,
  Truck,
  ShieldCheck,
  Database
} from 'lucide-react';
import { getAppTheme } from './theme/theme';
import { translations } from './i18n/translations';
import type { Language } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { RoleDashboards } from './components/RoleDashboards';
import { ListingCatalog } from './components/ListingCatalog';
import { ChainOfCustodyVisualizer } from './components/ChainOfCustodyVisualizer';
import { EprComplianceView } from './components/EprComplianceView';
import { DatabaseSchemaView } from './components/DatabaseSchemaView';

export const App: React.FC = () => {
  const [mode, setMode] = useState<'light' | 'dark'>('dark');
  const [lang, setLang] = useState<Language>('en');
  const [role, setRole] = useState<string>('Corporate');
  const [tabIndex, setTabIndex] = useState<number>(4); // Default to Database Schema view as requested by user

  const t = translations[lang];
  const theme = getAppTheme(mode);

  const toggleMode = () => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default', pb: 6 }}>
        <Navbar
          mode={mode}
          toggleMode={toggleMode}
          lang={lang}
          setLang={setLang}
          role={role}
          setRole={setRole}
        />

        <Container maxWidth="xl" sx={{ mt: 3 }}>
          {/* Navigation Tabs */}
          <Paper sx={{ mb: 4, borderRadius: 3, p: 0.5 }}>
            <Tabs
              value={tabIndex}
              onChange={(_, val) => setTabIndex(val)}
              variant="scrollable"
              scrollButtons="auto"
              indicatorColor="primary"
              textColor="primary"
            >
              <Tab icon={<LayoutDashboard size={18} />} iconPosition="start" label={t.nav.dashboard} sx={{ fontWeight: 700 }} />
              <Tab icon={<Boxes size={18} />} iconPosition="start" label={t.nav.listings} sx={{ fontWeight: 700 }} />
              <Tab icon={<Truck size={18} />} iconPosition="start" label={t.nav.pickups} sx={{ fontWeight: 700 }} />
              <Tab icon={<ShieldCheck size={18} />} iconPosition="start" label={t.nav.compliance} sx={{ fontWeight: 700 }} />
              <Tab icon={<Database size={18} />} iconPosition="start" label={t.nav.dbSchema} sx={{ fontWeight: 700 }} />
            </Tabs>
          </Paper>

          {/* Tab Views */}
          {tabIndex === 0 && <RoleDashboards role={role} />}
          {tabIndex === 1 && <ListingCatalog />}
          {tabIndex === 2 && <ChainOfCustodyVisualizer />}
          {tabIndex === 3 && <EprComplianceView />}
          {tabIndex === 4 && <DatabaseSchemaView />}
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default App;
