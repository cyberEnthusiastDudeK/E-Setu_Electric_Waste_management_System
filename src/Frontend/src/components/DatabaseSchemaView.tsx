import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Paper,
  Button,
  Tabs,
  Tab
} from '@mui/material';
import {
  Database,
  Key,
  Link,
  Code,
  Table,
  CheckCircle2,
  Download
} from 'lucide-react';

interface SchemaTable {
  name: string;
  db: string;
  description: string;
  columns: {
    name: string;
    type: string;
    isPk?: boolean;
    isFk?: boolean;
    fkTarget?: string;
    nullable?: boolean;
    notes?: string;
  }[];
  indexes: string[];
}

export const DatabaseSchemaView: React.FC = () => {
  const [activeDb, setActiveDb] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'erd' | 'sql'>('erd');

  const schemaTables: SchemaTable[] = [
    {
      name: 'Users',
      db: 'eSetu_Identity_Db',
      description: 'System user accounts across all roles (Admin, Corporate, Recycler, Collector, Consumer).',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'Email', type: 'VARCHAR(256)', notes: 'Unique Index' },
        { name: 'PasswordHash', type: 'VARCHAR(512)', notes: 'PBKDF2 SHA-512' },
        { name: 'Salt', type: 'VARCHAR(128)' },
        { name: 'FullName', type: 'NVARCHAR(200)' },
        { name: 'Role', type: 'VARCHAR(50)' },
        { name: 'Phone', type: 'VARCHAR(20)' },
        { name: 'KycStatus', type: 'VARCHAR(30)', notes: 'Pending / Approved / Rejected' },
        { name: 'IsMfaEnabled', type: 'BIT / BOOLEAN' },
        { name: 'CreatedAt', type: 'DATETIME2 / TIMESTAMPTZ' }
      ],
      indexes: ['UX_Users_Email (UNIQUE)', 'IX_Users_Role']
    },
    {
      name: 'OrganizationKycs',
      db: 'eSetu_Identity_Db',
      description: 'Corporate and Recycler regulatory KYC compliance & license verification records.',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'UserId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'OrganizationName', type: 'NVARCHAR(250)' },
        { name: 'CpcbLicenseNumber', type: 'VARCHAR(100)', notes: 'CPCB Regulatory Ref' },
        { name: 'Gstin', type: 'VARCHAR(15)', notes: 'GSTIN Tax Identifier' },
        { name: 'IecCode', type: 'VARCHAR(50)' },
        { name: 'DocumentUrl', type: 'NVARCHAR(500)' },
        { name: 'VerificationStatus', type: 'VARCHAR(30)' },
        { name: 'SubmittedAt', type: 'DATETIME2 / TIMESTAMPTZ' },
        { name: 'VerifiedAt', type: 'DATETIME2 / TIMESTAMPTZ', nullable: true }
      ],
      indexes: ['IX_OrganizationKycs_UserId', 'IX_OrganizationKycs_CpcbLicenseNumber']
    },
    {
      name: 'EWasteItems',
      db: 'eSetu_Listing_Db',
      description: 'e-Waste asset catalog items posted for pickup, recovery, or auction.',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'GeneratorId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'Title', type: 'NVARCHAR(200)' },
        { name: 'Category', type: 'VARCHAR(100)', notes: 'IT, Battery, Solar, Cables' },
        { name: 'Description', type: 'NVARCHAR(MAX)' },
        { name: 'WeightKg', type: 'DECIMAL(18,2)' },
        { name: 'Quantity', type: 'INT' },
        { name: 'Condition', type: 'VARCHAR(50)' },
        { name: 'IsHazardous', type: 'BIT / BOOLEAN', notes: 'Class 9 HazMat' },
        { name: 'HazardousNotes', type: 'NVARCHAR(500)', nullable: true },
        { name: 'Address', type: 'NVARCHAR(500)' },
        { name: 'Latitude', type: 'DOUBLE / GEOMETRY', notes: 'PostGIS Point' },
        { name: 'Longitude', type: 'DOUBLE / GEOMETRY', notes: 'PostGIS Point' },
        { name: 'Status', type: 'VARCHAR(50)', notes: 'Available / Scheduled / PickedUp' },
        { name: 'IsDeleted', type: 'BIT / BOOLEAN', notes: 'Soft Delete Filter' }
      ],
      indexes: ['IX_EWasteItems_Category', 'IX_EWasteItems_Status', 'SPATIAL_IX_Location']
    },
    {
      name: 'PickupRequests',
      db: 'eSetu_Tracking_Db',
      description: 'Core lifecycle pickup tracking record linking Generator, Collector, and Recycler.',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'ListingId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'EWasteItems.Id' },
        { name: 'GeneratorId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'CollectorId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id', nullable: true },
        { name: 'RecyclerId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id', nullable: true },
        { name: 'CurrentState', type: 'INT / VARCHAR(30)', notes: 'State Machine State' },
        { name: 'ScheduledTime', type: 'DATETIME2 / TIMESTAMPTZ' },
        { name: 'PickupAddress', type: 'NVARCHAR(500)' },
        { name: 'Latitude', type: 'DOUBLE' },
        { name: 'Longitude', type: 'DOUBLE' },
        { name: 'QrCodeContent', type: 'VARCHAR(256)', notes: 'Encrypted Token' },
        { name: 'GenesisHash', type: 'VARCHAR(128)', notes: 'H0 Hash' },
        { name: 'LatestHash', type: 'VARCHAR(128)', notes: 'Latest Hi Chain Hash' },
        { name: 'IsDisputed', type: 'BIT / BOOLEAN' }
      ],
      indexes: ['IX_PickupRequests_CurrentState', 'IX_PickupRequests_ListingId']
    },
    {
      name: 'ChainOfCustodyEvents',
      db: 'eSetu_Tracking_Db',
      description: 'Cryptographically appended SHA-256 chain log. Strictly immutable (Updates/Deletes rejected).',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'PickupId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'PickupRequests.Id' },
        { name: 'SequenceNumber', type: 'INT', notes: 'Incremental sequence 1, 2, 3...' },
        { name: 'State', type: 'VARCHAR(50)' },
        { name: 'EventTimestamp', type: 'DATETIME2 / TIMESTAMPTZ' },
        { name: 'ActorId', type: 'VARCHAR(100)' },
        { name: 'OrganizationId', type: 'VARCHAR(100)' },
        { name: 'Latitude', type: 'DOUBLE' },
        { name: 'Longitude', type: 'DOUBLE' },
        { name: 'PhotoHash', type: 'VARCHAR(128)', notes: 'SHA-256 Photo Payload' },
        { name: 'PreviousHash', type: 'VARCHAR(128)', notes: 'H_{i-1}' },
        { name: 'CurrentHash', type: 'VARCHAR(128)', notes: 'H_i SHA-256 Hash' }
      ],
      indexes: ['IX_ChainOfCustodyEvents_PickupId', 'UX_ChainOfCustodyEvents_CurrentHash (UNIQUE)']
    },
    {
      name: 'GreenCertificates',
      db: 'eSetu_Compliance_Db',
      description: 'Verifiable green recycling certificates issued for corporate EPR compliance.',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'PickupId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'PickupRequests.Id' },
        { name: 'GeneratorId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'RecyclerId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'CertificateNumber', type: 'VARCHAR(100)', notes: 'CPCB Format Ref' },
        { name: 'TonnageKg', type: 'DOUBLE / DECIMAL' },
        { name: 'Category', type: 'VARCHAR(100)' },
        { name: 'RecyclingMethod', type: 'NVARCHAR(200)' },
        { name: 'Co2SavedKg', type: 'DOUBLE' },
        { name: 'DigitalSignature', type: 'VARCHAR(512)', notes: 'RSA-SHA256 Base64' },
        { name: 'IssuedAt', type: 'DATETIME2 / TIMESTAMPTZ' }
      ],
      indexes: ['UX_GreenCertificates_CertificateNumber (UNIQUE)', 'IX_GreenCertificates_GeneratorId']
    },
    {
      name: 'Invoices',
      db: 'eSetu_Payment_Db',
      description: 'Billing, 18% GST calculation, and escrow payout settlement records.',
      columns: [
        { name: 'Id', type: 'UNIQUEIDENTIFIER / UUID', isPk: true },
        { name: 'InvoiceNumber', type: 'VARCHAR(100)', notes: 'INV-ESETU-YYYYMM-XXXXX' },
        { name: 'PickupId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'PickupRequests.Id' },
        { name: 'PayerId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'PayeeId', type: 'UNIQUEIDENTIFIER / UUID', isFk: true, fkTarget: 'Users.Id' },
        { name: 'SubTotal', type: 'DECIMAL(18,2)' },
        { name: 'TaxGst', type: 'DECIMAL(18,2)', notes: '18% Standard GST' },
        { name: 'TotalAmount', type: 'DECIMAL(18,2)' },
        { name: 'PaymentStatus', type: 'VARCHAR(30)', notes: 'Pending / Paid / Refunded' },
        { name: 'PaidAt', type: 'DATETIME2 / TIMESTAMPTZ', nullable: true }
      ],
      indexes: ['UX_Invoices_InvoiceNumber (UNIQUE)', 'IX_Invoices_PayerId', 'IX_Invoices_PayeeId']
    }
  ];

  const filteredTables = schemaTables.filter(
    (t) => activeDb === 'All' || t.db === activeDb
  );

  const generateSqlDdl = () => {
    return `-- =========================================================
-- e-Setu Enterprise e-Waste Exchange & Tracking Platform
-- Combined DDL Database Schema (Azure SQL / PostgreSQL Compatible)
-- Generated: ${new Date().toISOString()}
-- =========================================================

-- 1. Identity Microservice Schema
CREATE TABLE Users (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    Email VARCHAR(256) NOT NULL UNIQUE,
    PasswordHash VARCHAR(512) NOT NULL,
    Salt VARCHAR(128) NOT NULL,
    FullName NVARCHAR(200) NOT NULL,
    Role VARCHAR(50) NOT NULL,
    Phone VARCHAR(20),
    KycStatus VARCHAR(30) DEFAULT 'Pending',
    IsMfaEnabled BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

CREATE TABLE OrganizationKycs (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES Users(Id),
    OrganizationName NVARCHAR(250) NOT NULL,
    CpcbLicenseNumber VARCHAR(100) NOT NULL,
    Gstin VARCHAR(15) NOT NULL,
    IecCode VARCHAR(50),
    DocumentUrl NVARCHAR(500),
    VerificationStatus VARCHAR(30) DEFAULT 'UnderReview',
    SubmittedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    VerifiedAt DATETIME2 NULL
);

-- 2. Listing Microservice Schema
CREATE TABLE EWasteItems (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    GeneratorId UNIQUEIDENTIFIER NOT NULL,
    Title NVARCHAR(200) NOT NULL,
    Category VARCHAR(100) NOT NULL,
    Description NVARCHAR(MAX),
    WeightKg DECIMAL(18,2) NOT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    Condition VARCHAR(50) NOT NULL,
    IsHazardous BIT DEFAULT 0,
    HazardousNotes NVARCHAR(500),
    Address NVARCHAR(500) NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    Status VARCHAR(50) DEFAULT 'Available',
    IsDeleted BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- 3. Tracking & Cryptographic Chain of Custody Schema
CREATE TABLE PickupRequests (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ListingId UNIQUEIDENTIFIER NOT NULL,
    GeneratorId UNIQUEIDENTIFIER NOT NULL,
    CollectorId UNIQUEIDENTIFIER NULL,
    RecyclerId UNIQUEIDENTIFIER NULL,
    CurrentState INT NOT NULL DEFAULT 0, -- StateMachine State
    ScheduledTime DATETIME2 NOT NULL,
    PickupAddress NVARCHAR(500) NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    QrCodeContent VARCHAR(256) NOT NULL,
    GenesisHash VARCHAR(128) NOT NULL,
    LatestHash VARCHAR(128) NOT NULL,
    IsDisputed BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

CREATE TABLE ChainOfCustodyEvents (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PickupId UNIQUEIDENTIFIER NOT NULL FOREIGN KEY REFERENCES PickupRequests(Id),
    SequenceNumber INT NOT NULL,
    State VARCHAR(50) NOT NULL,
    EventTimestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    ActorId VARCHAR(100) NOT NULL,
    OrganizationId VARCHAR(100) NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    PhotoHash VARCHAR(128) NOT NULL,
    PreviousHash VARCHAR(128) NOT NULL,
    CurrentHash VARCHAR(128) NOT NULL UNIQUE
);

-- 4. EPR Compliance & Green Certificates Schema
CREATE TABLE GreenCertificates (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PickupId UNIQUEIDENTIFIER NOT NULL,
    GeneratorId UNIQUEIDENTIFIER NOT NULL,
    RecyclerId UNIQUEIDENTIFIER NOT NULL,
    CertificateNumber VARCHAR(100) NOT NULL UNIQUE,
    TonnageKg FLOAT NOT NULL,
    Category VARCHAR(100) NOT NULL,
    RecyclingMethod NVARCHAR(200) NOT NULL,
    Co2SavedKg FLOAT NOT NULL,
    DigitalSignature VARCHAR(512) NOT NULL, -- RSA-SHA256 Base64
    IssuedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- 5. Payment & Escrow Invoicing Schema
CREATE TABLE Invoices (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    InvoiceNumber VARCHAR(100) NOT NULL UNIQUE,
    PickupId UNIQUEIDENTIFIER NOT NULL,
    PayerId UNIQUEIDENTIFIER NOT NULL,
    PayeeId UNIQUEIDENTIFIER NOT NULL,
    SubTotal DECIMAL(18,2) NOT NULL,
    TaxGst DECIMAL(18,2) NOT NULL, -- 18% GST
    TotalAmount DECIMAL(18,2) NOT NULL,
    Currency VARCHAR(10) DEFAULT 'INR',
    PaymentStatus VARCHAR(30) DEFAULT 'Pending',
    DueDate DATETIME2 NOT NULL,
    PaidAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- Indexes for High Performance Geospatial and State Lookups
CREATE INDEX IX_EWasteItems_Category ON EWasteItems(Category);
CREATE INDEX IX_PickupRequests_State ON PickupRequests(CurrentState);
CREATE UNIQUE INDEX UX_ChainEvents_CurrentHash ON ChainOfCustodyEvents(CurrentHash);
CREATE UNIQUE INDEX UX_Invoices_InvoiceNumber ON Invoices(InvoiceNumber);
`;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header Banner */}
      <Card sx={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff', border: '1px solid rgba(16,185,129,0.3)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#10b981', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Database size={24} /> Microservices Database Schema & ERD Inspector
              </Typography>
              <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                7 Core Microservice Relational & Spatial Databases • Azure SQL & PostgreSQL/PostGIS Schema Specification
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button
                variant={viewMode === 'erd' ? 'contained' : 'outlined'}
                color="success"
                startIcon={<Table size={18} />}
                onClick={() => setViewMode('erd')}
                sx={{ fontWeight: 700 }}
              >
                Visual ERD & Tables
              </Button>
              <Button
                variant={viewMode === 'sql' ? 'contained' : 'outlined'}
                color="info"
                startIcon={<Code size={18} />}
                onClick={() => setViewMode('sql')}
                sx={{ fontWeight: 700 }}
              >
                SQL DDL Script
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Database Selector Tabs */}
      <Paper sx={{ p: 0.5, borderRadius: 2 }}>
        <Tabs
          value={activeDb}
          onChange={(_, val) => setActiveDb(val)}
          variant="scrollable"
          scrollButtons="auto"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab value="All" label="All Microservice DBs (Architecture View)" sx={{ fontWeight: 700 }} />
          <Tab value="eSetu_Identity_Db" label="Identity DB" sx={{ fontWeight: 700 }} />
          <Tab value="eSetu_Listing_Db" label="Listing DB" sx={{ fontWeight: 700 }} />
          <Tab value="eSetu_Tracking_Db" label="Tracking & Custody DB" sx={{ fontWeight: 700 }} />
          <Tab value="eSetu_Compliance_Db" label="Compliance DB" sx={{ fontWeight: 700 }} />
          <Tab value="eSetu_Payment_Db" label="Payment DB" sx={{ fontWeight: 700 }} />
        </Tabs>
      </Paper>

      {viewMode === 'erd' ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {filteredTables.map((tbl) => (
            <Card key={tbl.name} sx={{ borderLeft: '4px solid #10b981' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#10b981' }}>
                      {tbl.name}
                    </Typography>
                    <Chip label={tbl.db} size="small" color="secondary" sx={{ fontWeight: 700 }} />
                  </Box>
                  <Chip
                    icon={<CheckCircle2 size={14} color="#10b981" />}
                    label={`${tbl.columns.length} Columns`}
                    size="small"
                    variant="outlined"
                    color="success"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {tbl.description}
                </Typography>

                {/* Columns Table */}
                <Box sx={{ overflowX: 'auto', mb: 2 }}>
                  <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <Box component="thead">
                      <Box component="tr" sx={{ borderBottom: '2px solid', borderColor: 'divider', background: 'action.hover' }}>
                        <Box component="th" sx={{ p: 1.2, width: '25%' }}>Column Name</Box>
                        <Box component="th" sx={{ p: 1.2, width: '25%' }}>Data Type</Box>
                        <Box component="th" sx={{ p: 1.2, width: '20%' }}>Keys & Constraints</Box>
                        <Box component="th" sx={{ p: 1.2, width: '30%' }}>Notes / Specifications</Box>
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {tbl.columns.map((col) => (
                        <Box component="tr" key={col.name} sx={{ borderBottom: '1px solid', borderColor: 'divider', '&:hover': { background: 'action.hover' } }}>
                          <Box component="td" sx={{ p: 1.2, fontWeight: col.isPk || col.isFk ? 700 : 400 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {col.isPk && <Key size={14} color="#eab308" />}
                              {col.isFk && <Link size={14} color="#06b6d4" />}
                              {col.name}
                            </Box>
                          </Box>
                          <Box component="td" sx={{ p: 1.2, fontFamily: 'monospace', color: '#10b981' }}>
                            {col.type}
                          </Box>
                          <Box component="td" sx={{ p: 1.2 }}>
                            {col.isPk && <Chip label="PK" size="small" color="warning" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 800, mr: 0.5 }} />}
                            {col.isFk && <Chip label={`FK → ${col.fkTarget}`} size="small" color="info" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }} />}
                            {col.nullable && <Typography variant="caption" color="text.secondary"> (Nullable)</Typography>}
                          </Box>
                          <Box component="td" sx={{ p: 1.2, color: 'text.secondary', fontSize: '0.8rem' }}>
                            {col.notes || '-'}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>

                {/* Indexes */}
                {tbl.indexes.length > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Indexes:</Typography>
                    {tbl.indexes.map((idx) => (
                      <Chip key={idx} label={idx} size="small" variant="outlined" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }} />
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Code size={20} color="#10b981" /> Production DDL SQL Schema Script
              </Typography>
              <Button variant="outlined" color="success" startIcon={<Download size={16} />}>
                Export schema.sql
              </Button>
            </Box>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                backgroundColor: '#0f172a',
                color: '#38bdf8',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                overflowX: 'auto',
                borderRadius: 2,
                maxHeight: 600
              }}
            >
              <pre style={{ margin: 0 }}>{generateSqlDdl()}</pre>
            </Paper>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};
