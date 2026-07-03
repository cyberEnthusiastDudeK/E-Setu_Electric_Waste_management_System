import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  TextField,
  MenuItem,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch
} from '@mui/material';
import {
  Search,
  Plus,
  AlertTriangle,
  Scale,
  MapPin,
  Box as BoxIcon,
  Truck
} from 'lucide-react';

interface EWasteItem {
  id: string;
  title: string;
  category: string;
  description: string;
  weightKg: number;
  quantity: number;
  condition: string;
  isHazardous: boolean;
  hazardousNotes?: string;
  address: string;
  status: string;
}

export const ListingCatalog: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const [items, setItems] = useState<EWasteItem[]>([
    {
      id: '22222222-2222-2222-2222-222222222222',
      title: 'Enterprise Rack Servers & Core Switches',
      category: 'IT Hardware',
      description: '20x Dell PowerEdge R740 Rack Servers with dual Xeon CPUs, 256GB RAM, fully wiped drives.',
      weightKg: 350,
      quantity: 20,
      condition: 'Refurbishable',
      isHazardous: false,
      address: 'Bandra Kurla Complex, Mumbai, MH',
      status: 'Available'
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      title: 'Decommissioned Li-Ion EV Battery Modules',
      category: 'Batteries',
      description: 'High voltage NMC lithium battery packs for industrial recycling and cobalt/nickel extraction.',
      weightKg: 1200,
      quantity: 15,
      condition: 'Scrap',
      isHazardous: true,
      hazardousNotes: 'Class 9 HazMat procedures required for transport.',
      address: 'Okhla Industrial Area Phase III, New Delhi',
      status: 'Available'
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      title: 'Monocrystalline Solar PV Panels Lot',
      category: 'Solar Modules',
      description: '450W solar panels with minor micro-cracks, suitable for silicon and glass reclamation.',
      weightKg: 850,
      quantity: 40,
      condition: 'Scrap',
      isHazardous: false,
      address: 'GIDC Industrial Estate, Ahmedabad, GJ',
      status: 'Scheduled'
    },
    {
      id: '55555555-5555-5555-5555-555555555555',
      title: 'Industrial Heavy Copper & Armored Cabling',
      category: 'Cables & Wiring',
      description: 'High purity copper power distribution wiring rolls from plant upgrading.',
      weightKg: 2400,
      quantity: 8,
      condition: 'Scrap',
      isHazardous: false,
      address: 'Peenya Industrial Area, Bengaluru, KA',
      status: 'Available'
    }
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('IT Hardware');
  const [newDesc, setNewDesc] = useState('');
  const [newWeight, setNewWeight] = useState(100);
  const [newQty, setNewQty] = useState(10);
  const [newCondition] = useState('Refurbishable');
  const [newIsHaz, setNewIsHaz] = useState(false);
  const [newHazNotes, setNewHazNotes] = useState('');
  const [newAddress, setNewAddress] = useState('Whitefield, Bengaluru');

  const handleCreateListing = () => {
    const newItem: EWasteItem = {
      id: GuidGenerator(),
      title: newTitle || 'e-Waste Collection Batch',
      category: newCategory,
      description: newDesc || 'Standard enterprise e-waste lot for authorized recycling.',
      weightKg: Number(newWeight),
      quantity: Number(newQty),
      condition: newCondition,
      isHazardous: newIsHaz,
      hazardousNotes: newHazNotes,
      address: newAddress,
      status: 'Available'
    };

    setItems([newItem, ...items]);
    setOpenCreateDialog(false);
    resetForm();
  };

  const resetForm = () => {
    setNewTitle('');
    setNewDesc('');
    setNewWeight(100);
    setNewQty(10);
    setNewIsHaz(false);
  };

  function GuidGenerator() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0,
        v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Search & Action Bar */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 2, flexGrow: 1, maxWidth: 600 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search e-waste catalog by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} />
                  </InputAdornment>
                )
              }
            }}
          />
          <TextField
            select
            size="small"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="All">All Categories</MenuItem>
            <MenuItem value="IT Hardware">IT Hardware</MenuItem>
            <MenuItem value="Batteries">Batteries</MenuItem>
            <MenuItem value="Solar Modules">Solar Modules</MenuItem>
            <MenuItem value="Cables & Wiring">Cables & Wiring</MenuItem>
          </TextField>
        </Box>

        <Button
          variant="contained"
          color="success"
          startIcon={<Plus size={18} />}
          onClick={() => setOpenCreateDialog(true)}
          sx={{ fontWeight: 700, px: 3 }}
        >
          Post New Listing
        </Button>
      </Box>

      {/* Responsive Grid Layout */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {filteredItems.map((item) => (
          <Card key={item.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Chip label={item.category} color="primary" size="small" sx={{ fontWeight: 700 }} />
                  {item.isHazardous ? (
                    <Chip
                      icon={<AlertTriangle size={14} color="#ef4444" />}
                      label="HAZARDOUS"
                      color="error"
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  ) : (
                    <Chip label={item.status} color="success" variant="outlined" size="small" sx={{ fontWeight: 600 }} />
                  )}
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  {item.title}
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                  {item.description}
                </Typography>
              </Box>

              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Scale size={14} /> Total Weight
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {item.weightKg.toLocaleString()} kg
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <BoxIcon size={14} /> Quantity / Condition
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {item.quantity} units ({item.condition})
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                  <MapPin size={14} color="#10b981" /> {item.address}
                </Typography>

                <Button fullWidth variant="outlined" color="success" startIcon={<Truck size={18} />}>
                  Schedule Pickup Dispatch
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Create Listing Dialog Modal */}
      <Dialog open={openCreateDialog} onClose={() => setOpenCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Post New e-Waste Asset Listing</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <TextField
            label="Listing Title"
            fullWidth
            size="small"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Enterprise Laptop Fleet & Monitors"
          />
          <TextField
            select
            label="Category"
            fullWidth
            size="small"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            <MenuItem value="IT Hardware">IT Hardware</MenuItem>
            <MenuItem value="Batteries">Batteries</MenuItem>
            <MenuItem value="Solar Modules">Solar Modules</MenuItem>
            <MenuItem value="Cables & Wiring">Cables & Wiring</MenuItem>
          </TextField>
          <TextField
            label="Description & Item Details"
            fullWidth
            multiline
            rows={3}
            size="small"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Weight (kg)"
              type="number"
              fullWidth
              size="small"
              value={newWeight}
              onChange={(e) => setNewWeight(Number(e.target.value))}
            />
            <TextField
              label="Quantity"
              type="number"
              fullWidth
              size="small"
              value={newQty}
              onChange={(e) => setNewQty(Number(e.target.value))}
            />
          </Box>
          <TextField
            label="Pickup Address / Facility Location"
            fullWidth
            size="small"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
          />
          <FormControlLabel
            control={
              <Switch checked={newIsHaz} onChange={(e) => setNewIsHaz(e.target.checked)} color="error" />
            }
            label="Contains Hazardous Materials (Class 9 HazMat)"
          />
          {newIsHaz && (
            <TextField
              label="Hazardous Material Notes"
              fullWidth
              size="small"
              value={newHazNotes}
              onChange={(e) => setNewHazNotes(e.target.value)}
              placeholder="e.g. Contains Heavy Metals / Acidic Electrolyte"
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenCreateDialog(false)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handleCreateListing} sx={{ fontWeight: 700 }}>
            Publish Listing
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
