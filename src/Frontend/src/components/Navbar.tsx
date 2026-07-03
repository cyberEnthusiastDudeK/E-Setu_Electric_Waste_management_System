import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Select,
  MenuItem,
  Box,
  Chip,
  Badge
} from '@mui/material';
import {
  RefreshCw,
  Sun,
  Moon,
  Languages,
  Bell,
  ShieldCheck
} from 'lucide-react';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface NavbarProps {
  mode: 'light' | 'dark';
  toggleMode: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  role: string;
  setRole: (role: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  toggleMode,
  lang,
  setLang,
  role,
  setRole
}) => {
  const t = translations[lang];

  return (
    <AppBar position="sticky" color="default" elevation={1} sx={{ backdropFilter: 'blur(10px)', backgroundColor: mode === 'dark' ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.85)' }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(16,185,129,0.3)'
            }}
          >
            <RefreshCw size={26} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1, background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              e-Setu
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {t.subtitle}
            </Typography>
          </Box>
          <Chip
            icon={<ShieldCheck size={14} color="#10b981" />}
            label="Gov Verified"
            size="small"
            color="success"
            variant="outlined"
            sx={{ ml: 1, height: 24, fontSize: '0.7rem', display: { xs: 'none', md: 'inline-flex' } }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* Role Switcher */}
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            size="small"
            sx={{ height: 36, borderRadius: 2, fontSize: '0.85rem', fontWeight: 600 }}
          >
            <MenuItem value="Admin">{t.roles.admin}</MenuItem>
            <MenuItem value="Corporate">{t.roles.corporate}</MenuItem>
            <MenuItem value="Recycler">{t.roles.recycler}</MenuItem>
            <MenuItem value="Collector">{t.roles.collector}</MenuItem>
            <MenuItem value="Consumer">{t.roles.consumer}</MenuItem>
          </Select>

          {/* Language Selector */}
          <Select
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            size="small"
            startAdornment={<Languages size={16} style={{ marginRight: 6 }} />}
            sx={{ height: 36, borderRadius: 2, fontSize: '0.85rem' }}
          >
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="hi">हिन्दी</MenuItem>
            <MenuItem value="gu">ગુજરાતી</MenuItem>
          </Select>

          {/* Theme Toggle */}
          <IconButton onClick={toggleMode} color="inherit" size="small">
            {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </IconButton>

          <IconButton color="inherit" size="small">
            <Badge badgeContent={3} color="error">
              <Bell size={20} />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
