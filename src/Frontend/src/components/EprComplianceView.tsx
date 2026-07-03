import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper
} from '@mui/material';
import {
  ShieldCheck,
  FileCheck,
  Download,
  Award,
  Leaf,
  CheckCircle,
  Lock
} from 'lucide-react';

export const EprComplianceView: React.FC = () => {
  const eprData = {
    organizationName: 'Tata Consultancy Services Ltd.',
    registrationNo: 'CPCB-EPR-2026-TCS-0992',
    fiscalYear: '2025 - 2026',
    requiredTargetKg: 50000,
    achievedTargetKg: 42250,
    co2OffsetTons: 105.6,
    certificatesCount: 48,
    status: 'ON TRACK (84.5%)'
  };

  const certificates = [
    {
      certNum: 'ESETU-EPR-20260702-89A1F4',
      date: '2026-07-02',
      recycler: 'Attero Recycling Pvt. Ltd. (Authorized Hub)',
      category: 'IT Hardware',
      tonnageKg: 14500,
      co2OffsetKg: 36250,
      digitalSignature: 'MEQCID11g+m08/9GZ+6a4...RSA-SHA256-VERIFIED'
    },
    {
      certNum: 'ESETU-EPR-20260618-C3B2E9',
      date: '2026-06-18',
      recycler: 'EcoRecycle India Ltd.',
      category: 'Consumer Electronics',
      tonnageKg: 18250,
      co2OffsetKg: 45625,
      digitalSignature: 'QEBCID88x+k19/8GY+7b3...RSA-SHA256-VERIFIED'
    },
    {
      certNum: 'ESETU-EPR-20260530-E5D7A1',
      date: '2026-05-30',
      recycler: 'GreenTek Remanufacturing',
      category: 'Li-Ion Batteries',
      tonnageKg: 9500,
      co2OffsetKg: 23750,
      digitalSignature: 'ZEACID44y+n12/4GZ+9c1...RSA-SHA256-VERIFIED'
    }
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Target Progress Card */}
      <Card sx={{ background: 'linear-gradient(135deg, #06b6d4 0%, #059669 100%)', color: '#fff' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1.5, opacity: 0.9 }}>
                EPR Regulatory Obligation • Fiscal Year {eprData.fiscalYear}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5 }}>
                {eprData.organizationName}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                CPCB Reg No: <code>{eprData.registrationNo}</code>
              </Typography>
            </Box>
            <Chip
              icon={<ShieldCheck size={18} color="#fff" />}
              label={eprData.status}
              sx={{ background: 'rgba(255,255,255,0.25)', color: '#fff', fontWeight: 800, px: 1, height: 36, fontSize: '0.9rem' }}
            />
          </Box>

          <Box sx={{ my: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                Recycling Progress: {eprData.achievedTargetKg.toLocaleString()} / {eprData.requiredTargetKg.toLocaleString()} kg
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                84.5%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={84.5}
              sx={{ height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.3)', '& .MuiLinearProgress-bar': { backgroundColor: '#ffffff' } }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2, mt: 1 }}>
            <Paper sx={{ p: 2, background: 'rgba(255,255,255,0.15)', color: '#fff', borderRadius: 2 }}>
              <Typography variant="caption">Total CO2 Offset</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Leaf size={20} /> {eprData.co2OffsetTons} Metric Tons
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, background: 'rgba(255,255,255,0.15)', color: '#fff', borderRadius: 2 }}>
              <Typography variant="caption">Green Certificates</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Award size={20} /> {eprData.certificatesCount} Verifiable Certs
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, background: 'rgba(255,255,255,0.15)', color: '#fff', borderRadius: 2 }}>
              <Typography variant="caption">CPCB Audit Status</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircle size={20} /> Compliant
              </Typography>
            </Paper>
          </Box>
        </CardContent>
      </Card>

      {/* Issued Certificates List */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
              <FileCheck size={22} color="#10b981" /> Digitally Signed Green Certificates
            </Typography>
            <Button variant="outlined" color="success" startIcon={<Download size={18} />}>
              Export CPCB Audit Filing PDF
            </Button>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {certificates.map((cert) => (
              <Paper
                key={cert.certNum}
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#10b981' }}>
                      Certificate #{cert.certNum}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Issued Date: {cert.date} • Category: <strong>{cert.category}</strong>
                    </Typography>
                  </Box>
                  <Chip
                    icon={<Lock size={14} color="#10b981" />}
                    label="RSA-SHA256 SIGNED"
                    color="success"
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' }, gap: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Authorized Recycler Facility
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {cert.recycler}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Recycled Tonnage
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {cert.tonnageKg.toLocaleString()} kg
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      CO2 Avoided
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#10b981' }}>
                      {(cert.co2OffsetKg / 1000).toFixed(2)} Tons
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ fontFamily: 'monospace', fontSize: '0.75rem', p: 1.5, background: 'action.hover', borderRadius: 2 }}>
                  <strong>Digital Signature Hash:</strong> <code>{cert.digitalSignature}</code>
                </Box>
              </Paper>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
