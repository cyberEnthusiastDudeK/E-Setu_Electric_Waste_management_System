import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Paper
} from '@mui/material';
import {
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

interface RoleDashboardsProps {
  role: string;
}

export const RoleDashboards: React.FC<RoleDashboardsProps> = ({ role }) => {
  if (role === 'Admin') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Total e-Waste Recycled</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#10b981', my: 1 }}>1,450.85 Tons</Typography>
              <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TrendingUp size={14} /> +24.5% from last month
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Verified Organizations</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#06b6d4', my: 1 }}>412</Typography>
              <Typography variant="caption" color="text.secondary">Corporates & Producers</Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Authorized Recyclers</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#8b5cf6', my: 1 }}>85</Typography>
              <Typography variant="caption" color="text.secondary">Active Recycling Facilities</Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">Active Field Collectors</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#f59e0b', my: 1 }}>120</Typography>
              <Typography variant="caption" color="text.secondary">Logistics Fleets</Typography>
            </CardContent>
          </Card>
        </Box>

        <Card sx={{ p: 1 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>System Audit & Security Alert Log</Typography>
            <Paper sx={{ p: 2, background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShieldAlert size={18} /> Zero Chain Tampering Detected
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Nightly cryptographic background validator passed 1,890 chain verification cycles with 100% SHA-256 match.
              </Typography>
            </Paper>
          </CardContent>
        </Card>
      </Box>
    );
  }

  if (role === 'Recycler') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Facility Capacity Utilization</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#10b981', mb: 2 }}>76.4%</Typography>
              <LinearProgress variant="determinate" value={76.4} color="success" sx={{ height: 10, borderRadius: 5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Processing 38.2 / 50.0 Metric Tons per day
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Precious Material Recovery Yield (This Month)</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <Box>
                  <Typography variant="caption">Copper Recovered</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#f97316' }}>4,200 kg</Typography>
                </Box>
                <Box>
                  <Typography variant="caption">Gold Extracted</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#eab308' }}>185.5 grams</Typography>
                </Box>
                <Box>
                  <Typography variant="caption">Aluminum Yield</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#94a3b8' }}>3,100 kg</Typography>
                </Box>
                <Box>
                  <Typography variant="caption">Silver Extracted</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#cbd5e1' }}>840.0 grams</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  }

  if (role === 'Collector') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="caption">Assigned Pickups Today</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#06b6d4', my: 1 }}>12</Typography>
              <Typography variant="caption" color="success.main">8 Completed • 3 EnRoute</Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="caption">Fleet Distance Covered</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#10b981', my: 1 }}>148.5 km</Typography>
              <Typography variant="caption">Optimized GPS Routing Active</Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="caption">Vehicle Capacity Used</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#f59e0b', my: 1 }}>82%</Typography>
              <Typography variant="caption">4,100 / 5,000 kg Payload</Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  }

  if (role === 'Consumer') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="caption">Items Recycled</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#10b981', my: 1 }}>8 Units</Typography>
              <Typography variant="caption" color="text.secondary">Laptops, Phones & Chargers</Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="caption">Green Credit Points</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#eab308', my: 1 }}>1,250</Typography>
              <Typography variant="caption" color="text.secondary">Redeemable for Cashback</Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="caption">CO2 Prevented</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#06b6d4', my: 1 }}>48.2 kg</Typography>
              <Typography variant="caption" color="text.secondary">Equivalent to 2.4 Trees Planted</Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    );
  }

  // Corporate Default
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="caption" color="text.secondary">EPR Fulfillment</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#10b981', my: 1 }}>84.5%</Typography>
            <Typography variant="caption" color="success.main">42.2 / 50.0 Tons</Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Carbon Footprint Saved</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#06b6d4', my: 1 }}>105.6 Tons</Typography>
            <Typography variant="caption">CO2 Offset Equivalent</Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Green Certificates</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#8b5cf6', my: 1 }}>48</Typography>
            <Typography variant="caption">Verified by SHA-256</Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Active Pickups</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#f59e0b', my: 1 }}>3</Typography>
            <Typography variant="caption">In Transit & Handover</Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};
