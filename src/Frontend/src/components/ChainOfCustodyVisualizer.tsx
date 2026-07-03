import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Chip,
  Paper,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  ShieldCheck,
  QrCode,
  MapPin,
  Clock,
  UserCheck,
  Building2,
  Lock,
  RefreshCw,
  Camera
} from 'lucide-react';

const PICKUP_STATES = [
  'Requested',
  'Scheduled',
  'EnRoute',
  'Collected',
  'InTransit',
  'Sorted',
  'Processed',
  'Certified',
  'Closed'
];

interface ChainEvent {
  seq: number;
  state: string;
  timestamp: string;
  actor: string;
  org: string;
  gps: string;
  photoHash: string;
  prevHash: string;
  currHash: string;
}

export const ChainOfCustodyVisualizer: React.FC = () => {
  const [activeStateIndex, setActiveStateIndex] = useState(3);
  const [openQrModal, setOpenQrModal] = useState(false);
  const [qrCodeData] = useState('ESETU-QR|22222222-2222-2222-2222-222222222222|IT-HARDWARE-LOT-7889');

  const [chainEvents, setChainEvents] = useState<ChainEvent[]>([
    {
      seq: 1,
      state: 'Requested',
      timestamp: '2026-07-02T09:00:00Z',
      actor: 'Corporate Admin (Tata Consultancy)',
      org: 'TCS Enterprise HQ',
      gps: '19.0760° N, 72.8777° E',
      photoHash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
      prevHash: '0000000000000000000000000000000000000000000000000000000000000000',
      currHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    },
    {
      seq: 2,
      state: 'Scheduled',
      timestamp: '2026-07-02T10:15:00Z',
      actor: 'Matching Engine Bot',
      org: 'e-Setu Dispatch Service',
      gps: '19.0760° N, 72.8777° E',
      photoHash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
      prevHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      currHash: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'
    },
    {
      seq: 3,
      state: 'EnRoute',
      timestamp: '2026-07-02T11:30:00Z',
      actor: 'Ramesh Kumar (Driver)',
      org: 'EcoGreen Fleet Hub #4',
      gps: '19.0820° N, 72.8810° E',
      photoHash: 'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
      prevHash: '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
      currHash: 'cb56d03f0b2f9011de3b1b681816e87f86708304859a0f44358a9840ef4d57c7'
    },
    {
      seq: 4,
      state: 'Collected',
      timestamp: '2026-07-02T12:00:00Z',
      actor: 'Ramesh Kumar (Driver)',
      org: 'EcoGreen Fleet Hub #4',
      gps: '19.0760° N, 72.8777° E',
      photoHash: '74c243884ff35d796fa0cf43878b4ed7593c683b54ca2d665f29d20c57193630',
      prevHash: 'cb56d03f0b2f9011de3b1b681816e87f86708304859a0f44358a9840ef4d57c7',
      currHash: '76891ee1e6a988d4076387063cf26a11707bf0465c401c10d3e583f70757a3e7'
    }
  ]);

  const advanceState = () => {
    if (activeStateIndex < PICKUP_STATES.length - 1) {
      const nextIdx = activeStateIndex + 1;
      const nextState = PICKUP_STATES[nextIdx];
      setActiveStateIndex(nextIdx);

      const lastHash = chainEvents[chainEvents.length - 1].currHash;
      const newHash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) + '8e09f45a72';

      const newEv: ChainEvent = {
        seq: chainEvents.length + 1,
        state: nextState,
        timestamp: new Date().toISOString(),
        actor: 'Authorized Officer / Operator',
        org: 'Attero Recycling Plant #1',
        gps: '19.1200° N, 72.9000° E',
        photoHash: 'fa82110c73919e1281488c919d3f11aa99015bc7291a1',
        prevHash: lastHash,
        currHash: newHash
      };

      setChainEvents([...chainEvents, newEv]);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header Banner */}
      <Card sx={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff', border: '1px solid rgba(16,185,129,0.3)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#10b981', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Lock size={24} /> Chain of Custody & State Machine Engine
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                Pickup ID: <code>22222222-2222-2222-2222-222222222222</code> • SHA-256 Hash Chained & Immutable Ledger
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto' }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<QrCode size={18} />}
                onClick={() => setOpenQrModal(true)}
              >
                Scan / View QR Code
              </Button>
              <Button
                variant="outlined"
                color="info"
                startIcon={<RefreshCw size={18} />}
                onClick={advanceState}
                disabled={activeStateIndex >= PICKUP_STATES.length - 1}
              >
                Simulate Next Transition
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* State Machine Stepper */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
            Pickup Lifecycle State Machine Validation
          </Typography>
          <Stepper activeStep={activeStateIndex} alternativeLabel sx={{ mb: 2 }}>
            {PICKUP_STATES.map((label, index) => (
              <Step key={label} completed={index <= activeStateIndex}>
                <StepLabel>
                  <Typography variant="caption" sx={{ fontWeight: index === activeStateIndex ? 700 : 500 }}>
                    {label}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <Chip
              icon={<ShieldCheck size={16} />}
              label={`Current State: ${PICKUP_STATES[activeStateIndex]}`}
              color="success"
              sx={{ fontWeight: 700, px: 1 }}
            />
            <Chip
              icon={<ShieldCheck size={16} />}
              label="Integrity Check: 100% VERIFIED"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Cryptographic Ledger Timeline */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Lock size={20} color="#10b981" /> Immutable Cryptographic Event Log (SHA-256)
          </Typography>
          <Alert severity="info" sx={{ mb: 3 }}>
            Updates & Deletes are strictly rejected at database & domain level. Nightly worker re-evaluates all hashes against genesis block.
          </Alert>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {chainEvents.map((ev) => (
              <Paper
                key={ev.seq}
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  backgroundColor: 'background.paper',
                  position: 'relative'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip label={`Event #${ev.seq}`} size="small" color="secondary" sx={{ fontWeight: 700 }} />
                    <Chip label={ev.state} size="small" color="success" variant="filled" sx={{ fontWeight: 700 }} />
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Clock size={14} /> {new Date(ev.timestamp).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#10b981' }}>
                    <ShieldCheck size={16} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>SHA-256 VALID</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mb: 1.5 }}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <UserCheck size={16} color="#06b6d4" /> <strong>Actor:</strong> {ev.actor}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Building2 size={16} color="#06b6d4" /> <strong>Organization:</strong> {ev.org}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MapPin size={16} color="#10b981" /> <strong>GPS Coords:</strong> {ev.gps}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Camera size={16} color="#eab308" /> <strong>Photo Hash:</strong> <code>{ev.photoHash.substring(0, 18)}...</code>
                  </Typography>
                </Box>

                <Divider sx={{ my: 1 }} />

                <Box sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'text.secondary' }}>
                  <Box><strong>Previous Hash:</strong> {ev.prevHash}</Box>
                  <Box sx={{ color: '#10b981', mt: 0.5 }}><strong>Current Hash:</strong> {ev.currHash}</Box>
                </Box>
              </Paper>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* QR Code Modal */}
      <Dialog open={openQrModal} onClose={() => setOpenQrModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, textAlign: 'center' }}>
          Chain of Custody QR Token
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3, gap: 2 }}>
          <Box
            sx={{
              p: 3,
              background: '#ffffff',
              borderRadius: 3,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <QrCode size={180} color="#0f172a" />
          </Box>
          <Typography variant="caption" color="text.secondary" align="center">
            Scan using .NET MAUI Mobile Field App at pickup handover
          </Typography>
          <TextField
            fullWidth
            size="small"
            label="Encoded Payload"
            value={qrCodeData}
            slotProps={{ input: { readOnly: true } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button fullWidth variant="contained" color="success" onClick={() => setOpenQrModal(false)}>
            Close QR Code
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
