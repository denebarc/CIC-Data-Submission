import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Users, DollarSign, FileSpreadsheet, AlertCircle, ChevronDown, ChevronRight, CreditCard, Edit2, Save, X, Download } from 'lucide-react';

export default function CicDataSubmission() {
  const [borrowers, setBorrowers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedBorrowers, setExpandedBorrowers] = useState(new Set());
  const [activeLoanTabs, setActiveLoanTabs] = useState({});
  const [editingBorrower, setEditingBorrower] = useState(null); // Track which borrower is being edited
  const [editingLoan, setEditingLoan] = useState(null); // Track which loan is being edited
  const [editedData, setEditedData] = useState({}); // Store temporary edits

  // Apply global styles to ensure full width
  useEffect(() => {
    // Set body and root styles
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.width = '100%';
    document.body.style.minHeight = '100vh';
    document.body.style.boxSizing = 'border-box';
    
    // Also ensure html element is full width
    document.documentElement.style.margin = '0';
    document.documentElement.style.padding = '0';
    document.documentElement.style.width = '100%';
    document.documentElement.style.boxSizing = 'border-box';
    
    // Get the root React element and ensure it's full width
    const rootElement = document.getElementById('root');
    if (rootElement) {
      rootElement.style.margin = '0';
      rootElement.style.padding = '0';
      rootElement.style.width = '100%';
      rootElement.style.minHeight = '100vh';
      rootElement.style.boxSizing = 'border-box';
    }
  }, []);

  const parseExcelFile = (file) => {
    setLoading(true);
    setError(null);
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        if (jsonData.length === 0) {
          throw new Error('The Excel file is empty');
        }
        
        const parsedData = parseRows(jsonData);
        setBorrowers(parsedData);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Failed to parse Excel file');
        setLoading(false);
      }
    };
    
    reader.onerror = () => {
      setError('Failed to read the file');
      setLoading(false);
    };
    
    reader.readAsArrayBuffer(file);
  };

  const parseRows = (rows) => {
    const borrowersList = [];
    const loansMap = {}; // Map to store loans by Provider Subject No (borrower's unique ID)
    let borrowerHeaders = null;
    let loanHeaders = null;
    let inLoanSection = false;
    
    // First pass: collect all borrowers and loans
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      
      if (!row || row.length === 0) continue;
      
      const recordType = row[0];
      
      // Check if this is a header row
      if (recordType === 'Record Type' || recordType === 'RECORD TYPE') {
        // Determine if this is borrower or loan headers based on next row
        if (i + 1 < rows.length) {
          const nextRecordType = rows[i + 1][0];
          if (nextRecordType === 'ID') {
            borrowerHeaders = row;
            inLoanSection = false;
          } else if (nextRecordType === 'CI') {
            loanHeaders = row;
            inLoanSection = true;
          }
        }
        continue;
      }
      
      // Borrower record
      if (recordType === 'ID') {
        const borrower = {
          recordType: row[0],
          providerCode: row[1], // Bank code
          branchCode: row[2],
          subjectReferenceDate: row[3],
          providerSubjectNo: row[4], // BORROWER'S UNIQUE ID
          title: row[5],
          firstName: row[6],
          lastName: row[7],
          middleName: row[8],
          suffix: row[9],
          nickname: row[10],
          previousLastName: row[11],
          gender: row[12],
          dateOfBirth: row[13],
          placeOfBirth: row[14],
          countryCode: row[15],
          // Capture additional borrower fields
          additionalFields: row.slice(16).map((value, index) => ({
            label: borrowerHeaders && borrowerHeaders[16 + index] ? borrowerHeaders[16 + index] : `Field ${17 + index}`,
            value: value
          })),
          loans: []
        };
        borrowersList.push(borrower);
        inLoanSection = false;
      } 
      // Loan record (CI type)
      else if (recordType === 'CI') {
        const loan = {
          recordType: row[0],
          providerCode: row[1], // Bank code
          branchCode: row[2],
          subjectReferenceDate: row[3],
          providerSubjectNo: row[4], // BORROWER'S UNIQUE ID (to match with borrower)
          providerContractNo: row[5], // LOAN'S UNIQUE ID
          contractType: row[6],
          contractPhase: row[7],
          contractStatus: row[8],
          currency: row[9],
          // Capture additional loan fields with their headers
          additionalFields: row.slice(10).map((value, index) => ({
            label: loanHeaders && loanHeaders[10 + index] ? loanHeaders[10 + index] : `Field ${11 + index}`,
            value: value
          }))
        };
        
        // Store loan in map by Provider Subject No (borrower's unique ID)
        const borrowerSubjectNo = row[4];
        if (!loansMap[borrowerSubjectNo]) {
          loansMap[borrowerSubjectNo] = [];
        }
        loansMap[borrowerSubjectNo].push(loan);
      }
    }
    
    // Second pass: assign loans to borrowers based on matching Provider Subject No
    for (let borrower of borrowersList) {
      if (loansMap[borrower.providerSubjectNo]) {
        borrower.loans = loansMap[borrower.providerSubjectNo];
      }
    }
    
    return borrowersList;
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      parseExcelFile(file);
    }
  };

  const toggleBorrower = (index) => {
    const newExpanded = new Set(expandedBorrowers);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
      // Set first loan as active when expanding
      if (borrowers[index].loans.length > 0) {
        setActiveLoanTabs(prev => ({ ...prev, [index]: 0 }));
      }
    }
    setExpandedBorrowers(newExpanded);
  };

  const setActiveLoanTab = (borrowerIndex, loanIndex) => {
    setActiveLoanTabs(prev => ({ ...prev, [borrowerIndex]: loanIndex }));
  };

  // Edit mode handlers
  const startEditingBorrower = (borrowerIndex) => {
    setEditingBorrower(borrowerIndex);
    setEditingLoan(null); // Cancel any loan editing
    setEditedData({ ...borrowers[borrowerIndex] });
  };

  const startEditingLoan = (borrowerIndex, loanIndex) => {
    setEditingLoan({ borrowerIndex, loanIndex });
    setEditingBorrower(null); // Cancel any borrower editing
    const loan = borrowers[borrowerIndex].loans[loanIndex];
    setEditedData({ ...loan });
  };

  const cancelEditing = () => {
    setEditingBorrower(null);
    setEditingLoan(null);
    setEditedData({});
  };

  const saveBorrowerEdits = (borrowerIndex) => {
    const updatedBorrowers = [...borrowers];
    updatedBorrowers[borrowerIndex] = { ...editedData };
    setBorrowers(updatedBorrowers);
    cancelEditing();
  };

  const saveLoanEdits = (borrowerIndex, loanIndex) => {
    const updatedBorrowers = [...borrowers];
    updatedBorrowers[borrowerIndex].loans[loanIndex] = { ...editedData };
    setBorrowers(updatedBorrowers);
    cancelEditing();
  };

  const handleFieldChange = (fieldName, value) => {
    setEditedData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleAdditionalFieldChange = (index, value) => {
    setEditedData(prev => {
      const newAdditionalFields = [...(prev.additionalFields || [])];
      newAdditionalFields[index] = { ...newAdditionalFields[index], value };
      return { ...prev, additionalFields: newAdditionalFields };
    });
  };

  const formatValue = (value) => {
    if (value === null || value === undefined || value === '') return '—';
    return String(value);
  };

  const exportToPipeDelimited = () => {
    // Get provider code from first borrower (they should all have the same provider code)
    const providerCode = borrowers[0]?.providerCode || 'RB003850';
    
    // Generate timestamp in YYYYMMDDHHMMSS format (military time)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timestamp = `${year}${month}${day}${hours}${minutes}${seconds}`;
    
    // Generate filename
    const filename = `${providerCode}_CSDF_${timestamp}.txt`;
    
    // Format date for header: DDMMYYYY
    const headerDate = `${day}${month}${year}`;
    
    // Get current month name
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const currentMonth = monthNames[now.getMonth()];
    
    // Build the file content
    let content = '';
    
    // Header line
    const headerLine = [
      'HD',
      providerCode,
      headerDate,
      '1.0',
      '0',
      `Submission for the month of ${currentMonth}`
    ].join('|');
    
    content += headerLine + '\n';
    
    // Helper function to clean values for export (keep empty as empty, not '—')
    const cleanValue = (value) => {
      if (value === null || value === undefined || value === '' || value === '—') {
        return '';
      }
      return String(value);
    };
    
    // FIRST: Export all borrowers (following exact Excel column order)
    borrowers.forEach(borrower => {
      const borrowerFields = [
        'ID', // Column 0: Record Type
        cleanValue(borrower.providerCode), // Column 1
        cleanValue(borrower.branchCode), // Column 2
        cleanValue(borrower.subjectReferenceDate), // Column 3
        cleanValue(borrower.providerSubjectNo), // Column 4
        cleanValue(borrower.title), // Column 5
        cleanValue(borrower.firstName), // Column 6
        cleanValue(borrower.lastName), // Column 7
        cleanValue(borrower.middleName), // Column 8
        cleanValue(borrower.suffix), // Column 9
        cleanValue(borrower.nickname), // Column 10
        cleanValue(borrower.previousLastName), // Column 11
        cleanValue(borrower.gender), // Column 12
        cleanValue(borrower.dateOfBirth), // Column 13
        cleanValue(borrower.placeOfBirth), // Column 14
        cleanValue(borrower.countryCode), // Column 15
      ];
      
      // Add additional borrower fields (Column 16+) in order
      if (borrower.additionalFields && borrower.additionalFields.length > 0) {
        borrower.additionalFields.forEach(field => {
          borrowerFields.push(cleanValue(field.value));
        });
      }
      
      content += borrowerFields.join('|') + '\n';
    });
    
    // SECOND: Export all loans (following exact Excel column order)
    borrowers.forEach(borrower => {
      if (borrower.loans && borrower.loans.length > 0) {
        borrower.loans.forEach(loan => {
          const loanFields = [
            'CI', // Column 0: Record Type
            cleanValue(loan.providerCode), // Column 1
            cleanValue(loan.branchCode), // Column 2
            cleanValue(loan.subjectReferenceDate), // Column 3
            cleanValue(loan.providerSubjectNo), // Column 4
            cleanValue(loan.providerContractNo), // Column 5
            cleanValue(loan.contractType), // Column 6
            cleanValue(loan.contractPhase), // Column 7
            cleanValue(loan.contractStatus), // Column 8
            cleanValue(loan.currency), // Column 9
          ];
          
          // Add additional loan fields (Column 10+) in order
          if (loan.additionalFields && loan.additionalFields.length > 0) {
            loan.additionalFields.forEach(field => {
              loanFields.push(cleanValue(field.value));
            });
          }
          
          content += loanFields.join('|') + '\n';
        });
      }
    });
    
    // Create blob and download
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: '#F5F5F0', // Pearl white
      fontFamily: '"Crimson Pro", "Georgia", serif',
      padding: '1rem',
      boxSizing: 'border-box',
    }}>
      <div style={{
        width: '100%',
        margin: '0 auto',
        padding: '0',
        boxSizing: 'border-box',
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem',
          padding: '1rem 0.5rem',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1rem',
            padding: '0.75rem 1.5rem',
            background: 'rgba(8, 179, 229, 0.1)', // Light blue background
            borderRadius: '100px',
            border: '2px solid rgba(8, 179, 229, 0.3)',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}>
            {/* Logo */}
            <img 
              src="/RuralBankPaete.png" 
              alt="Rural Bank of Paete Logo" 
              style={{
                width: '48px',
                height: '48px',
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
            <h1 style={{
              margin: 0,
              fontSize: 'clamp(1.25rem, 4vw, 2rem)',
              fontWeight: '600',
              color: '#1a1a1a', // Dark text for contrast
              letterSpacing: '-0.02em',
            }}>
              Rural Bank of Paete
            </h1>
          </div>
          <p style={{
            fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
            color: '#4a4a4a', // Dark gray for readability
            margin: 0,
            fontStyle: 'italic',
            padding: '0 1rem',
          }}>
            Import Excel files to view structured borrower and loan records
          </p>
        </div>

        {/* Upload Area */}
        <div style={{
          background: 'rgba(8, 179, 229, 0.08)',
          border: '2px dashed rgba(8, 179, 229, 0.4)',
          borderRadius: '1rem',
          padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 3vw, 2rem)',
          textAlign: 'center',
          marginBottom: '2rem',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.style.borderColor = 'rgba(8, 179, 229, 0.7)';
          e.currentTarget.style.background = 'rgba(8, 179, 229, 0.15)';
        }}
        onDragLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(8, 179, 229, 0.4)';
          e.currentTarget.style.background = 'rgba(8, 179, 229, 0.08)';
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.style.borderColor = 'rgba(8, 179, 229, 0.4)';
          e.currentTarget.style.background = 'rgba(8, 179, 229, 0.08)';
          const file = e.dataTransfer.files[0];
          if (file) parseExcelFile(file);
        }}>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            id="fileInput"
          />
          <label htmlFor="fileInput" style={{ cursor: 'pointer' }}>
            <Upload size={48} color="#08B3E5" style={{ marginBottom: '1rem' }} />
            <div style={{
              fontSize: 'clamp(1rem, 3vw, 1.25rem)',
              color: '#1a1a1a',
              marginBottom: '0.5rem',
              fontWeight: '500',
            }}>
              {loading ? 'Processing...' : 'Drop Excel file or click to browse'}
            </div>
            <div style={{
              fontSize: 'clamp(0.85rem, 2vw, 0.95rem)',
              color: '#4a4a4a',
            }}>
              Supports .xlsx and .xls formats
            </div>
          </label>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'rgba(220, 38, 38, 0.1)',
            border: '1px solid rgba(220, 38, 38, 0.4)',
            borderRadius: '0.75rem',
            padding: '1rem 1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}>
            <AlertCircle size={20} color="#dc2626" />
            <span style={{ color: '#991b1b', fontSize: '0.95rem', fontWeight: '500' }}>{error}</span>
          </div>
        )}

        {/* Summary Stats */}
        {borrowers.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}>
            <div style={{
              background: 'rgba(8, 179, 229, 0.15)',
              border: '2px solid rgba(8, 179, 229, 0.4)',
              borderRadius: '1rem',
              padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <Users size={20} color="#08B3E5" style={{ flexShrink: 0 }} />
                <span style={{ color: '#1a1a1a', fontSize: 'clamp(0.75rem, 2vw, 0.9rem)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
                  Total Borrowers
                </span>
              </div>
              <div style={{ fontSize: 'clamp(2rem, 6vw, 2.5rem)', fontWeight: '700', color: '#08B3E5' }}>
                {borrowers.length}
              </div>
            </div>

            <div style={{
              background: 'rgba(241, 220, 121, 0.2)',
              border: '2px solid rgba(241, 220, 121, 0.5)',
              borderRadius: '1rem',
              padding: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <DollarSign size={20} color="#C4A047" style={{ flexShrink: 0 }} />
                <span style={{ color: '#1a1a1a', fontSize: 'clamp(0.75rem, 2vw, 0.9rem)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
                  Total Loans
                </span>
              </div>
              <div style={{ fontSize: 'clamp(2rem, 6vw, 2.5rem)', fontWeight: '700', color: '#C4A047' }}>
                {borrowers.reduce((sum, b) => sum + b.loans.length, 0)}
              </div>
            </div>

            <div style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '2px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '1rem',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              gap: '1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <FileSpreadsheet size={20} color="#059669" style={{ flexShrink: 0 }} />
                <span style={{ color: '#1a1a1a', fontSize: 'clamp(0.75rem, 2vw, 0.9rem)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
                  Export Data
                </span>
              </div>
              <button
                onClick={exportToPipeDelimited}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  background: 'rgba(16, 185, 129, 0.2)',
                  border: '2px solid rgba(16, 185, 129, 0.5)',
                  borderRadius: '0.75rem',
                  color: '#059669',
                  fontSize: 'clamp(0.85rem, 2.2vw, 1rem)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit',
                  width: '100%',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <Download size={18} />
                Download TXT
              </button>
            </div>
          </div>
        )}

        {/* Borrowers List */}
        {borrowers.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            {borrowers.map((borrower, index) => (
              <div
                key={index}
                style={{
                  background: '#ffffff',
                  border: '2px solid rgba(8, 179, 229, 0.3)',
                  borderRadius: '1rem',
                  marginBottom: '1.5rem',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                }}
              >
                {/* Borrower Header */}
                <div
                  style={{
                    padding: 'clamp(1rem, 3vw, 1.5rem)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    background: 'linear-gradient(90deg, rgba(8, 179, 229, 0.12) 0%, transparent 100%)',
                    borderBottom: expandedBorrowers.has(index) ? '2px solid rgba(8, 179, 229, 0.2)' : 'none',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div 
                    onClick={() => toggleBorrower(index)}
                    style={{ flex: 1, minWidth: '200px', cursor: 'pointer' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      {expandedBorrowers.has(index) ? (
                        <ChevronDown size={20} color="#08B3E5" style={{ flexShrink: 0 }} />
                      ) : (
                        <ChevronRight size={20} color="#08B3E5" style={{ flexShrink: 0 }} />
                      )}
                      <h3 style={{
                        margin: 0,
                        fontSize: 'clamp(1.1rem, 3.5vw, 1.5rem)',
                        fontWeight: '600',
                        color: '#1a1a1a',
                        letterSpacing: '-0.01em',
                        wordBreak: 'break-word',
                      }}>
                        {formatValue(borrower.firstName)} {formatValue(borrower.lastName)}
                      </h3>
                      <span style={{
                        background: 'rgba(8, 179, 229, 0.2)',
                        color: '#06799C',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '100px',
                        fontSize: 'clamp(0.65rem, 1.8vw, 0.75rem)',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}>
                        {borrower.loans.length} Loan{borrower.loans.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      gap: 'clamp(0.75rem, 3vw, 2rem)',
                      color: '#4a4a4a',
                      fontSize: 'clamp(0.75rem, 2vw, 0.9rem)',
                      marginLeft: 'clamp(0rem, 3vw, 2rem)',
                      flexWrap: 'wrap',
                    }}>
                      <span style={{ whiteSpace: 'nowrap' }}>Provider: {formatValue(borrower.providerCode)}</span>
                      <span style={{ whiteSpace: 'nowrap' }}>DOB: {formatValue(borrower.dateOfBirth)}</span>
                      <span style={{ whiteSpace: 'nowrap' }}>Gender: {formatValue(borrower.gender)}</span>
                    </div>
                  </div>
                  
                  {/* Edit/Save/Cancel Buttons */}
                  {expandedBorrowers.has(index) && (
                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                      {editingBorrower === index ? (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              saveBorrowerEdits(index);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.5rem 1rem',
                              background: 'rgba(16, 185, 129, 0.15)',
                              border: '2px solid rgba(16, 185, 129, 0.4)',
                              borderRadius: '0.5rem',
                              color: '#059669',
                              fontSize: '0.875rem',
                              fontWeight: '600',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              fontFamily: 'inherit',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(16, 185, 129, 0.25)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(16, 185, 129, 0.15)';
                            }}
                          >
                            <Save size={16} />
                            Save
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              cancelEditing();
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.5rem 1rem',
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '2px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '0.5rem',
                              color: '#dc2626',
                              fontSize: '0.875rem',
                              fontWeight: '600',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              fontFamily: 'inherit',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                            }}
                          >
                            <X size={16} />
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditingBorrower(index);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.5rem 1rem',
                            background: 'rgba(8, 179, 229, 0.15)',
                            border: '2px solid rgba(8, 179, 229, 0.4)',
                            borderRadius: '0.5rem',
                            color: '#08B3E5',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontFamily: 'inherit',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(8, 179, 229, 0.25)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(8, 179, 229, 0.15)';
                          }}
                        >
                          <Edit2 size={16} />
                          Edit
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Borrower Details */}
                {expandedBorrowers.has(index) && (
                  <div style={{ padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
                    {/* Borrower Information Grid */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))',
                      gap: '1rem',
                      marginBottom: '2rem',
                    }}>
                      {[
                        { label: 'Provider Code (Bank)', value: editingBorrower === index ? editedData.providerCode : borrower.providerCode, field: 'providerCode' },
                        { label: 'Branch Code', value: editingBorrower === index ? editedData.branchCode : borrower.branchCode, field: 'branchCode' },
                        { label: 'Subject Ref Date', value: editingBorrower === index ? editedData.subjectReferenceDate : borrower.subjectReferenceDate, field: 'subjectReferenceDate' },
                        { label: 'Borrower ID', value: editingBorrower === index ? editedData.providerSubjectNo : borrower.providerSubjectNo, field: 'providerSubjectNo', highlight: true },
                        { label: 'Title', value: editingBorrower === index ? editedData.title : borrower.title, field: 'title' },
                        { label: 'Middle Name', value: editingBorrower === index ? editedData.middleName : borrower.middleName, field: 'middleName' },
                        { label: 'Suffix', value: editingBorrower === index ? editedData.suffix : borrower.suffix, field: 'suffix' },
                        { label: 'Nickname', value: editingBorrower === index ? editedData.nickname : borrower.nickname, field: 'nickname' },
                        { label: 'Previous Last Name', value: editingBorrower === index ? editedData.previousLastName : borrower.previousLastName, field: 'previousLastName' },
                        { label: 'Place of Birth', value: editingBorrower === index ? editedData.placeOfBirth : borrower.placeOfBirth, field: 'placeOfBirth' },
                        { label: 'Country Code', value: editingBorrower === index ? editedData.countryCode : borrower.countryCode, field: 'countryCode' },
                      ].map((field, idx) => (
                        <div key={idx}>
                          <div style={{
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            color: '#6b7280',
                            marginBottom: '0.25rem',
                            fontWeight: '600',
                          }}>
                            {field.label}
                          </div>
                          {editingBorrower === index ? (
                            <input
                              type="text"
                              value={field.value || ''}
                              onChange={(e) => handleFieldChange(field.field, e.target.value)}
                              style={{
                                width: '100%',
                                padding: '0.5rem',
                                fontSize: '0.95rem',
                                border: '2px solid rgba(8, 179, 229, 0.3)',
                                borderRadius: '0.5rem',
                                background: '#ffffff',
                                color: field.highlight ? '#08B3E5' : '#1a1a1a',
                                fontWeight: field.highlight ? '600' : '500',
                                fontFamily: 'inherit',
                                boxSizing: 'border-box',
                                outline: 'none',
                                transition: 'border-color 0.2s ease',
                              }}
                              onFocus={(e) => {
                                e.target.style.borderColor = 'rgba(8, 179, 229, 0.6)';
                              }}
                              onBlur={(e) => {
                                e.target.style.borderColor = 'rgba(8, 179, 229, 0.3)';
                              }}
                            />
                          ) : (
                            <div style={{
                              fontSize: '0.95rem',
                              color: field.highlight ? '#08B3E5' : '#1a1a1a',
                              fontWeight: field.highlight ? '600' : '500',
                            }}>
                              {formatValue(field.value)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Additional Borrower Fields */}
                    {borrower.additionalFields && borrower.additionalFields.length > 0 && 
                     borrower.additionalFields.some(field => field.value !== null && field.value !== undefined && field.value !== '') && (
                      <div style={{ 
                        marginTop: '2rem',
                        paddingTop: '2rem',
                        borderTop: '2px solid rgba(8, 179, 229, 0.15)'
                      }}>
                        <h4 style={{
                          fontSize: '1rem',
                          fontWeight: '600',
                          color: '#4a4a4a',
                          marginBottom: '1rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}>
                          Additional Borrower Information
                        </h4>
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))',
                          gap: '1rem',
                        }}>
                          {borrower.additionalFields.map((field, idx) => {
                            const editedField = editingBorrower === index && editedData.additionalFields ? editedData.additionalFields[idx] : field;
                            return (
                              field.value !== null && field.value !== undefined && field.value !== '' && (
                                <div key={idx}>
                                  <div style={{
                                    fontSize: '0.75rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                    color: '#6b7280',
                                    marginBottom: '0.25rem',
                                    fontWeight: '600',
                                  }}>
                                    {field.label}
                                  </div>
                                  {editingBorrower === index ? (
                                    <input
                                      type="text"
                                      value={editedField.value || ''}
                                      onChange={(e) => handleAdditionalFieldChange(idx, e.target.value)}
                                      style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        fontSize: '0.95rem',
                                        border: '2px solid rgba(8, 179, 229, 0.3)',
                                        borderRadius: '0.5rem',
                                        background: '#ffffff',
                                        color: '#1a1a1a',
                                        fontWeight: '500',
                                        fontFamily: 'inherit',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        transition: 'border-color 0.2s ease',
                                      }}
                                      onFocus={(e) => {
                                        e.target.style.borderColor = 'rgba(8, 179, 229, 0.6)';
                                      }}
                                      onBlur={(e) => {
                                        e.target.style.borderColor = 'rgba(8, 179, 229, 0.3)';
                                      }}
                                    />
                                  ) : (
                                    <div style={{
                                      fontSize: '0.95rem',
                                      color: '#1a1a1a',
                                      fontWeight: '500',
                                    }}>
                                      {formatValue(field.value)}
                                    </div>
                                  )}
                                </div>
                              )
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Loans Section with Tabs */}
                    {borrower.loans.length > 0 && (
                      <div>
                        <h4 style={{
                          fontSize: '1.1rem',
                          fontWeight: '600',
                          color: '#4a4a4a',
                          marginBottom: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}>
                          <CreditCard size={18} color="#C4A047" />
                          Loan Accounts ({borrower.loans.length})
                        </h4>

                        {/* Loan Tabs */}
                        <div style={{
                          display: 'flex',
                          gap: '0.5rem',
                          marginBottom: '1rem',
                          flexWrap: 'wrap',
                          overflowX: 'auto',
                        }}>
                          {borrower.loans.map((loan, loanIdx) => {
                            const isActive = (activeLoanTabs[index] ?? 0) === loanIdx;
                            return (
                              <button
                                key={loanIdx}
                                onClick={() => setActiveLoanTab(index, loanIdx)}
                                style={{
                                  padding: 'clamp(0.6rem, 2vw, 0.75rem) clamp(1rem, 3vw, 1.25rem)',
                                  borderRadius: '0.75rem',
                                  border: isActive 
                                    ? '2px solid rgba(241, 220, 121, 0.6)' 
                                    : '2px solid rgba(241, 220, 121, 0.3)',
                                  background: isActive 
                                    ? 'rgba(241, 220, 121, 0.25)' 
                                    : 'rgba(241, 220, 121, 0.1)',
                                  color: isActive ? '#8B7420' : '#A89454',
                                  fontSize: 'clamp(0.8rem, 2vw, 0.9rem)',
                                  fontWeight: isActive ? '600' : '500',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease',
                                  fontFamily: 'inherit',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                }}
                                onMouseEnter={(e) => {
                                  if (!isActive) {
                                    e.currentTarget.style.background = 'rgba(241, 220, 121, 0.18)';
                                    e.currentTarget.style.borderColor = 'rgba(241, 220, 121, 0.4)';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isActive) {
                                    e.currentTarget.style.background = 'rgba(241, 220, 121, 0.1)';
                                    e.currentTarget.style.borderColor = 'rgba(241, 220, 121, 0.3)';
                                  }
                                }}
                              >
                                <DollarSign size={16} />
                                Loan {loanIdx + 1}
                              </button>
                            );
                          })}
                        </div>

                        {/* Active Loan Details */}
                        {(() => {
                          const activeLoan = borrower.loans[activeLoanTabs[index] ?? 0];
                          if (!activeLoan) return null;

                          return (
                            <div style={{
                              background: 'rgba(241, 220, 121, 0.15)',
                              border: '2px solid rgba(241, 220, 121, 0.4)',
                              borderRadius: '0.75rem',
                              padding: 'clamp(1rem, 3vw, 1.5rem)',
                            }}>
                              {/* Loan Header */}
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '1rem',
                                marginBottom: '1.5rem',
                                paddingBottom: '1rem',
                                borderBottom: '2px solid rgba(241, 220, 121, 0.3)',
                                flexWrap: 'wrap',
                              }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                  <span style={{
                                    background: 'rgba(241, 220, 121, 0.3)',
                                    color: '#6B5610',
                                    padding: '0.375rem 0.75rem',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.75rem',
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                  }}>
                                    {activeLoan.contractType || 'Loan'}
                                  </span>
                                  <span style={{
                                    color: activeLoan.contractStatus === 'Active' ? '#16a34a' : '#C4A047',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                  }}>
                                    ● {activeLoan.contractStatus || 'N/A'}
                                  </span>
                                </div>
                                
                                {/* Loan Edit/Save/Cancel Buttons */}
                                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                                  {editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0) ? (
                                    <>
                                      <button
                                        onClick={() => saveLoanEdits(index, activeLoanTabs[index] ?? 0)}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.5rem',
                                          padding: '0.5rem 1rem',
                                          background: 'rgba(16, 185, 129, 0.15)',
                                          border: '2px solid rgba(16, 185, 129, 0.4)',
                                          borderRadius: '0.5rem',
                                          color: '#059669',
                                          fontSize: '0.875rem',
                                          fontWeight: '600',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          fontFamily: 'inherit',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.background = 'rgba(16, 185, 129, 0.25)';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.background = 'rgba(16, 185, 129, 0.15)';
                                        }}
                                      >
                                        <Save size={16} />
                                        Save
                                      </button>
                                      <button
                                        onClick={cancelEditing}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.5rem',
                                          padding: '0.5rem 1rem',
                                          background: 'rgba(239, 68, 68, 0.1)',
                                          border: '2px solid rgba(239, 68, 68, 0.3)',
                                          borderRadius: '0.5rem',
                                          color: '#dc2626',
                                          fontSize: '0.875rem',
                                          fontWeight: '600',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          fontFamily: 'inherit',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                                        }}
                                      >
                                        <X size={16} />
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => startEditingLoan(index, activeLoanTabs[index] ?? 0)}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        padding: '0.5rem 1rem',
                                        background: 'rgba(241, 220, 121, 0.2)',
                                        border: '2px solid rgba(241, 220, 121, 0.5)',
                                        borderRadius: '0.5rem',
                                        color: '#8B7420',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        fontFamily: 'inherit',
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'rgba(241, 220, 121, 0.3)';
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'rgba(241, 220, 121, 0.2)';
                                      }}
                                    >
                                      <Edit2 size={16} />
                                      Edit
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Loan Details Grid */}
                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                                gap: '1.25rem',
                              }}>
                                {[
                                  { label: 'Provider Code', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.providerCode : activeLoan.providerCode, field: 'providerCode' },
                                  { label: 'Branch Code', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.branchCode : activeLoan.branchCode, field: 'branchCode' },
                                  { label: 'Subject Ref Date', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.subjectReferenceDate : activeLoan.subjectReferenceDate, field: 'subjectReferenceDate' },
                                  { label: 'Borrower ID', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.providerSubjectNo : activeLoan.providerSubjectNo, field: 'providerSubjectNo' },
                                  { label: 'Loan ID', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.providerContractNo : activeLoan.providerContractNo, field: 'providerContractNo', highlight: true },
                                  { label: 'Contract Phase', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.contractPhase : activeLoan.contractPhase, field: 'contractPhase' },
                                  { label: 'Currency', value: (editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0)) ? editedData.currency : activeLoan.currency, field: 'currency' },
                                ].map((field, idx) => (
                                  <div key={idx}>
                                    <div style={{
                                      fontSize: '0.7rem',
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.05em',
                                      color: '#6b7280',
                                      marginBottom: '0.375rem',
                                      fontWeight: '600',
                                    }}>
                                      {field.label}
                                    </div>
                                    {editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0) ? (
                                      <input
                                        type="text"
                                        value={field.value || ''}
                                        onChange={(e) => handleFieldChange(field.field, e.target.value)}
                                        style={{
                                          width: '100%',
                                          padding: '0.5rem',
                                          fontSize: '0.95rem',
                                          border: '2px solid rgba(241, 220, 121, 0.5)',
                                          borderRadius: '0.5rem',
                                          background: '#ffffff',
                                          color: field.highlight ? '#C4A047' : '#1a1a1a',
                                          fontWeight: field.highlight ? '600' : '500',
                                          fontFamily: 'inherit',
                                          boxSizing: 'border-box',
                                          outline: 'none',
                                          transition: 'border-color 0.2s ease',
                                        }}
                                        onFocus={(e) => {
                                          e.target.style.borderColor = 'rgba(241, 220, 121, 0.8)';
                                        }}
                                        onBlur={(e) => {
                                          e.target.style.borderColor = 'rgba(241, 220, 121, 0.5)';
                                        }}
                                      />
                                    ) : (
                                      <div style={{
                                        fontSize: '0.95rem',
                                        color: field.highlight ? '#C4A047' : '#1a1a1a',
                                        fontWeight: field.highlight ? '600' : '500',
                                      }}>
                                        {formatValue(field.value)}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>

                              {/* Additional Fields Section */}
                              {activeLoan.additionalFields && activeLoan.additionalFields.length > 0 && 
                               activeLoan.additionalFields.some(field => field.value !== null && field.value !== undefined && field.value !== '') && (
                                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid rgba(241, 220, 121, 0.3)' }}>
                                  <div style={{
                                    fontSize: '0.8rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                    color: '#6b7280',
                                    marginBottom: '0.75rem',
                                    fontWeight: '600',
                                  }}>
                                    Additional Loan Information
                                  </div>
                                  <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                                    gap: '1rem',
                                  }}>
                                    {activeLoan.additionalFields.map((field, dataIdx) => {
                                      const isEditing = editingLoan && editingLoan.borrowerIndex === index && editingLoan.loanIndex === (activeLoanTabs[index] ?? 0);
                                      const editedField = isEditing && editedData.additionalFields ? editedData.additionalFields[dataIdx] : field;
                                      return (
                                        field.value !== null && field.value !== undefined && field.value !== '' && (
                                          <div key={dataIdx}>
                                            <div style={{
                                              fontSize: '0.7rem',
                                              textTransform: 'uppercase',
                                              letterSpacing: '0.05em',
                                              color: '#6b7280',
                                              marginBottom: '0.375rem',
                                              fontWeight: '600',
                                            }}>
                                              {field.label}
                                            </div>
                                            {isEditing ? (
                                              <input
                                                type="text"
                                                value={editedField.value || ''}
                                                onChange={(e) => handleAdditionalFieldChange(dataIdx, e.target.value)}
                                                style={{
                                                  width: '100%',
                                                  padding: '0.5rem',
                                                  fontSize: '0.95rem',
                                                  border: '2px solid rgba(241, 220, 121, 0.5)',
                                                  borderRadius: '0.5rem',
                                                  background: '#ffffff',
                                                  color: '#1a1a1a',
                                                  fontWeight: '500',
                                                  fontFamily: 'inherit',
                                                  boxSizing: 'border-box',
                                                  outline: 'none',
                                                  transition: 'border-color 0.2s ease',
                                                }}
                                                onFocus={(e) => {
                                                  e.target.style.borderColor = 'rgba(241, 220, 121, 0.8)';
                                                }}
                                                onBlur={(e) => {
                                                  e.target.style.borderColor = 'rgba(241, 220, 121, 0.5)';
                                                }}
                                              />
                                            ) : (
                                              <div style={{
                                                fontSize: '0.95rem',
                                                color: '#1a1a1a',
                                                fontWeight: '500',
                                              }}>
                                                {formatValue(field.value)}
                                              </div>
                                            )}
                                          </div>
                                        )
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* No Loans Message */}
                    {borrower.loans.length === 0 && (
                      <div style={{
                        textAlign: 'center',
                        padding: '2rem',
                        color: '#6b7280',
                        fontSize: '0.95rem',
                        background: 'rgba(241, 220, 121, 0.08)',
                        borderRadius: '0.75rem',
                        border: '2px dashed rgba(241, 220, 121, 0.3)',
                      }}>
                        <CreditCard size={32} color="#C4A047" style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
                        <div>No loan accounts found for this borrower</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Bottom Export Button */}
        {borrowers.length > 0 && (
          <div style={{
            marginTop: '3rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'center',
          }}>
            <button
              onClick={exportToPipeDelimited}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1.25rem 3rem',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.15) 100%)',
                border: '3px solid rgba(16, 185, 129, 0.5)',
                borderRadius: '1rem',
                color: '#059669',
                fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontFamily: 'inherit',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.35) 0%, rgba(16, 185, 129, 0.25) 100%)';
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.15) 100%)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.2)';
              }}
            >
              <Download size={24} />
              <span>Export to Pipe-Delimited File</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {borrowers.length === 0 && !loading && !error && (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: '#6b7280',
            fontSize: '1.1rem',
          }}>
            <FileSpreadsheet size={64} color="#08B3E5" style={{ marginBottom: '1rem', opacity: 0.4 }} />
            <div>Upload an Excel file to get started</div>
          </div>
        )}
      </div>
    </div>
  );
}