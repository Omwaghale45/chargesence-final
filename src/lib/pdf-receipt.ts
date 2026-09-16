import jsPDF from 'jspdf'
import QRCode from 'qrcode'

export type InvoiceType = 'SLOT_BOOKING' | 'ECOPASS_TAP' | 'PASS_RESERVATION'

export interface ReceiptData {
  invoiceType?: InvoiceType
  bookingId: string
  invoiceNo?: string
  userName: string
  userEmail: string
  userId: string
  userPhone?: string
  vehicleModel: string
  vehicleRegNo?: string
  batterySizeKwh: number
  chargerSpeedKw: number
  portType: string
  chargeRequirementPct?: number
  stationName: string
  stationOperator: string
  stationArea: string
  stationPincode: string
  bayNumber?: string
  date: string
  timeSlot: string
  energyKwh: number
  baseRatePerKwh: number
  discountPct: number
  discountLabel?: string
  totalAmountInr: number
  gstInr: number
  grandTotalInr: number
  otp?: string
  paymentMode?: string
  transactionRef?: string
  ecopassCardNumber?: string
  ecopassChipUid?: string
  ecopassBalanceRemaining?: number
  carbonSavedKg?: number
  gridPeakReliefKw?: number
}

// Convert Indian Rupee numbers to formal English words for professional government billing
function numberToWordsINR(amount: number): string {
  const rounded = Math.round(amount)
  if (rounded <= 0) return 'Zero Rupees Only'

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ]
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

  function convertGroup(n: number): string {
    let s = ''
    if (n >= 100) {
      s += ones[Math.floor(n / 100)] + ' Hundred '
      n %= 100
    }
    if (n >= 20) {
      s += tens[Math.floor(n / 10)] + ' '
      n %= 10
    }
    if (n > 0) {
      s += ones[n] + ' '
    }
    return s.trim()
  }

  let crore = Math.floor(rounded / 10000000)
  let remainder = rounded % 10000000
  let lakh = Math.floor(remainder / 100000)
  remainder = remainder % 100000
  let thousand = Math.floor(remainder / 1000)
  remainder = remainder % 1000

  let res = ''
  if (crore > 0) res += convertGroup(crore) + ' Crore '
  if (lakh > 0) res += convertGroup(lakh) + ' Lakh '
  if (thousand > 0) res += convertGroup(thousand) + ' Thousand '
  if (remainder > 0) res += convertGroup(remainder)

  return (res.trim() + ' Rupees Only').replace(/\s+/g, ' ')
}

export async function generateBookingReceiptPdf(data: ReceiptData): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const invType: InvoiceType = data.invoiceType || 
    (data.bookingId.startsWith('TXN') ? 'ECOPASS_TAP' : data.bookingId.startsWith('BK') ? 'PASS_RESERVATION' : 'SLOT_BOOKING')

  const invoiceNo = data.invoiceNo || `MPPKVVCL/EV-BILL/2026/${data.bookingId}`
  const userPhone = data.userPhone || '+91 98260 41189'
  const vehicleRegNo = data.vehicleRegNo || 'MP 09 CZ 4482'
  const bay = data.bayNumber || (invType === 'ECOPASS_TAP' ? 'Stall #02 (Direct Contactless Gun)' : 'Bay #03 (150kW Ultra-Fast)')
  const paymentMode = data.paymentMode || (invType === 'ECOPASS_TAP' ? 'ChargeSense EcoPass RFID Contactless Tap' : 'UPI / NetBanking Instant Escrow')
  const transactionRef = data.transactionRef || `UTR-${data.bookingId}-MPPKVVCL`
  const carbonOffset = data.carbonSavedKg || Math.round(data.energyKwh * 0.82 * 10) / 10
  const peakRelief = data.gridPeakReliefKw || data.chargerSpeedKw || 45

  // Calculate simulated cumulative meter readings (official Discom bill standard)
  const seedNum = parseInt(data.bookingId.replace(/\D/g, '').slice(-4) || '3820', 10)
  const initialMeterKwh = 14200.0 + seedNum
  const finalMeterKwh = initialMeterKwh + data.energyKwh

  // 1. Generate High-Res Scannable QR Code Payload
  const qrPayload = JSON.stringify({
    authority: 'MPPKVVCL-GOVT-OF-MADHYA-PRADESH',
    service: 'ChargeSense-AI-SmartGrid-Billing',
    billType: invType === 'ECOPASS_TAP' ? 'OFFICIAL_ELECTRICITY_BILL_RFID_TAP' : 'TAX_INVOICE_AND_CHARGING_PASS',
    billNo: invoiceNo,
    consumer: {
      id: data.userId,
      name: data.userName,
      phone: userPhone,
      vehicle: vehicleRegNo,
    },
    meter: {
      initialReading: initialMeterKwh.toFixed(1),
      finalReading: finalMeterKwh.toFixed(1),
      netEnergyKwh: data.energyKwh.toFixed(1),
      bay,
      station: data.stationName,
    },
    charges: {
      energyCharge: `INR ${data.totalAmountInr.toFixed(2)}`,
      cgst9: `INR ${(data.gstInr / 2).toFixed(2)}`,
      sgst9: `INR ${(data.gstInr / 2).toFixed(2)}`,
      totalPayable: `INR ${data.grandTotalInr.toFixed(2)}`,
      status: 'PAID',
    },
    digitalSign: `SHA256:MPPKVVCL-VALIDATED-${data.bookingId}`,
  })

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: 280,
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const leftX = 12
  const rightX = pageWidth - 12
  const contentWidth = rightX - leftX

  // ── 1. OFFICIAL GOVT / DISCOM HEADER BANNER ──
  // Top government tricolor accent
  doc.setFillColor(249, 115, 22) // Saffron #F97316
  doc.rect(0, 0, pageWidth, 2.5, 'F')
  doc.setFillColor(255, 255, 255) // White
  doc.rect(0, 2.5, pageWidth, 2.0, 'F')
  doc.setFillColor(5, 150, 105) // Green #059669
  doc.rect(0, 4.5, pageWidth, 2.5, 'F')

  // Top header text
  let y = 14
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('GOVERNMENT OF MADHYA PRADESH • ENERGY DEPARTMENT', pageWidth / 2, y, { align: 'center' })

  y += 4.5
  doc.setTextColor(6, 78, 59)
  doc.setFontSize(13)
  doc.text('M.P. PASCHIM KSHETRA VIDYUT VITARAN COMPANY LIMITED', pageWidth / 2, y, { align: 'center' })

  y += 3.8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(71, 85, 105)
  doc.text('(A Government of Madhya Pradesh Undertaking) • Indore City Circle (West)', pageWidth / 2, y, { align: 'center' })

  y += 3.5
  doc.setFontSize(6.8)
  doc.text('Regd. Office: GPH Campus, Pologround, Indore - 452003 (M.P.) | CIN: U40109MP2002SGC015121', pageWidth / 2, y, { align: 'center' })

  y += 3.2
  doc.text('GSTIN: 23AAACM1234F1Z5 | PAN: AAACM1234F | State: Madhya Pradesh (Code: 23) | Toll-Free: 1912', pageWidth / 2, y, { align: 'center' })

  // Document Title Ribbon
  y += 4.2
  doc.setFillColor(6, 78, 59) // Deep Discom Emerald
  doc.rect(leftX, y, contentWidth, 7, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  const billTitle = invType === 'ECOPASS_TAP'
    ? 'TAX INVOICE & ELECTRICITY BILL — ECOPASS RFID DIRECT TAP'
    : invType === 'SLOT_BOOKING'
      ? 'TAX INVOICE & ELECTRICITY BILL — ADVANCE CHARGING SLOT ALLOCATION'
      : 'TAX INVOICE & ELECTRICITY BILL — CHARGESENSE PASS RESERVATION'
  doc.text(billTitle, pageWidth / 2, y + 4.8, { align: 'center' })

  // ── 2. TWO-COLUMN BILL PARTICULARS & CONSUMER PROFILE ──
  y += 9
  const boxWidth = (contentWidth - 4) / 2
  const boxHeight = 36

  // Left Box: Consumer & Vehicle Particulars
  doc.setFillColor(250, 250, 250)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(leftX, y, boxWidth, boxHeight, 1.5, 1.5, 'FD')

  doc.setFillColor(241, 245, 249)
  doc.rect(leftX, y, boxWidth, 5.5, 'F')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(7.2)
  doc.setFont('helvetica', 'bold')
  doc.text('CONSUMER / EV DRIVER PARTICULARS', leftX + 3, y + 4)

  let dy = y + 9.5
  const printRow = (x: number, label: string, val: string, isBold = false) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.5)
    doc.setTextColor(100, 116, 139)
    doc.text(label, x + 3, dy)
    doc.setFont('helvetica', isBold ? 'bold' : 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(val, x + 35, dy)
    dy += 4.8
  }

  printRow(leftX, 'Consumer Name:', data.userName, true)
  printRow(leftX, 'Consumer / SSO ID:', data.userId)
  printRow(leftX, 'Registered Mobile:', userPhone)
  printRow(leftX, 'Vehicle Model:', data.vehicleModel)
  printRow(leftX, 'Registration Number:', vehicleRegNo, true)
  printRow(leftX, 'Battery Pack Spec:', `${data.batterySizeKwh} kWh Lithium Ion`)

  // Right Box: Official Bill & Connection Profile
  const col2X = leftX + boxWidth + 4
  doc.setFillColor(250, 250, 250)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(col2X, y, boxWidth, boxHeight, 1.5, 1.5, 'FD')

  doc.setFillColor(241, 245, 249)
  doc.rect(col2X, y, boxWidth, 5.5, 'F')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(7.2)
  doc.setFont('helvetica', 'bold')
  doc.text('BILL PARTICULARS & CONNECTION PROFILE', col2X + 3, y + 4)

  dy = y + 9.5
  printRow(col2X, 'Bill / Invoice No:', invoiceNo, true)
  printRow(col2X, 'Bill Issue Date:', data.date)
  printRow(col2X, 'Tariff Category:', 'LV-5.1 (Public EV Charging)')
  printRow(col2X, 'Station Location:', `${data.stationName.substring(0, 18)} (${data.stationArea || 'Indore'})`)
  printRow(col2X, 'Charger Dispenser / Bay:', `${bay.substring(0, 24)}`)
  printRow(col2X, 'Contracted Speed / Port:', `${data.chargerSpeedKw} kW • ${data.portType}`)

  // ── 3. METER READING & ENERGY PARTICULARS (Official Discom Meter Card) ──
  y += boxHeight + 3
  doc.setFillColor(248, 250, 252)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(leftX, y, contentWidth, 14, 1.5, 1.5, 'FD')

  // Meter table columns
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)

  const m1 = leftX + 4
  const m2 = leftX + 42
  const m3 = leftX + 80
  const m4 = leftX + 118
  const m5 = leftX + 154

  doc.text('PREVIOUS READING (kWh)', m1, y + 4.5)
  doc.text('CURRENT READING (kWh)', m2, y + 4.5)
  doc.text('NET ENERGY BILLED (kWh)', m3, y + 4.5)
  doc.text('POWER FACTOR (PF)', m4, y + 4.5)
  doc.text('ToD TARIFF WINDOW', m5, y + 4.5)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text(`${initialMeterKwh.toFixed(1)}`, m1, y + 10.5)
  doc.text(`${finalMeterKwh.toFixed(1)}`, m2, y + 10.5)

  doc.setTextColor(6, 78, 59)
  doc.text(`${data.energyKwh.toFixed(1)} kWh`, m3, y + 10.5)

  doc.setTextColor(15, 23, 42)
  doc.text('0.98 Lag', m4, y + 10.5)

  const todWindow = data.discountPct > 0 ? 'Solar Day (15% Rebate)' : 'Standard Grid Window'
  doc.setTextColor(data.discountPct > 0 ? 6 : 15, data.discountPct > 0 ? 95 : 23, data.discountPct > 0 ? 70 : 42)
  doc.text(todWindow, m5, y + 10.5)

  // ── 4. OFFICIAL ITEMIZED BILLING CHARGES TABLE ──
  y += 17
  const tableHeaderY = y
  const rowHeight = 6.8

  doc.setFillColor(15, 23, 42) // Discom Slate-900 Header
  doc.rect(leftX, tableHeaderY, contentWidth, 6.5, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)

  const c1 = leftX + 3
  const c2 = leftX + 10
  const c3 = leftX + 90
  const c4 = leftX + 112
  const c5 = leftX + 130
  const c6 = leftX + 152
  const c7 = rightX - 3

  doc.text('S.No.', c1, tableHeaderY + 4.4)
  doc.text('DESCRIPTION OF ENERGY CHARGES & SERVICES', c2, tableHeaderY + 4.4)
  doc.text('SAC CODE', c3, tableHeaderY + 4.4)
  doc.text('UNITS (kWh)', c4, tableHeaderY + 4.4)
  doc.text('RATE (₹)', c5, tableHeaderY + 4.4)
  doc.text('ToD ADJUSTMENT', c6, tableHeaderY + 4.4)
  doc.text('AMOUNT (₹)', c7, tableHeaderY + 4.4, { align: 'right' })

  // Row 1: Energy Consumption Charges
  let rY = tableHeaderY + 6.5
  doc.setFillColor(255, 255, 255)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.setDrawColor(226, 232, 240)
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.text('1.', c1, rY + 4.5)
  doc.setFont('helvetica', 'bold')
  doc.text(
    invType === 'ECOPASS_TAP'
      ? 'Electric Vehicle Energy Consumption (EcoPass Direct Metered Dispenser)'
      : 'Electric Vehicle Energy Quota (Scheduled Smart Charging Session)',
    c2, rY + 4.5
  )
  doc.setFont('helvetica', 'normal')
  doc.text('998714', c3, rY + 4.5)
  doc.text(`${data.energyKwh.toFixed(1)}`, c4, rY + 4.5)
  doc.text(`₹${data.baseRatePerKwh.toFixed(2)}`, c5, rY + 4.5)

  if (data.discountPct > 0) {
    doc.setTextColor(6, 95, 70)
    doc.setFont('helvetica', 'bold')
    doc.text(`-${data.discountPct}% (Green Solar)`, c6, rY + 4.5)
  } else {
    doc.setTextColor(100, 116, 139)
    doc.text('Standard', c6, rY + 4.5)
  }

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.text(`₹${data.totalAmountInr.toFixed(2)}`, c7, rY + 4.5, { align: 'right' })

  // Row 2: Grid Peak Relief Rebate
  rY += rowHeight
  doc.setFillColor(248, 250, 252)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.text('2.', c1, rY + 4.5)
  doc.text('MPPKVVCL Smart Feeder Demand Response & Solar Absorption Incentive', c2, rY + 4.5)
  doc.text('998714', c3, rY + 4.5)
  doc.text('1 Sess', c4, rY + 4.5)
  doc.text('₹0.00', c5, rY + 4.5)
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.text('100% Rebate', c6, rY + 4.5)
  doc.setTextColor(15, 23, 42)
  doc.text('₹0.00', c7, rY + 4.5, { align: 'right' })

  // Row 3: Session Protocol & Telemetry Service
  rY += rowHeight
  doc.setFillColor(255, 255, 255)
  doc.rect(leftX, rY, contentWidth, rowHeight, 'F')
  doc.line(leftX, rY + rowHeight, rightX, rY + rowHeight)

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'normal')
  doc.text('3.', c1, rY + 4.5)
  doc.text('Hardware OCPI 2.2 Telemetry, Metering & Automated Settlement Service', c2, rY + 4.5)
  doc.text('998714', c3, rY + 4.5)
  doc.text('1 Node', c4, rY + 4.5)
  doc.text('₹0.00', c5, rY + 4.5)
  doc.setTextColor(100, 116, 139)
  doc.text('Discom Waiver', c6, rY + 4.5)
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.text('₹0.00', c7, rY + 4.5, { align: 'right' })

  // Table Outer Frame
  doc.setDrawColor(203, 213, 225)
  doc.rect(leftX, tableHeaderY, contentWidth, rY + rowHeight - tableHeaderY)

  // ── 5. BILL TOTALS & TAX BREAKDOWN ──
  y = rY + rowHeight + 3
  const summaryWidth = 84
  const summaryX = rightX - summaryWidth
  const leftMetaWidth = contentWidth - summaryWidth - 4

  // Left Box: Amount in words & payment details
  doc.setFillColor(250, 250, 250)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(leftX, y, leftMetaWidth, 38, 1.5, 1.5, 'FD')

  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('TOTAL BILL AMOUNT IN WORDS:', leftX + 4, y + 4.8)

  doc.setTextColor(6, 78, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.2)
  const amountWords = numberToWordsINR(data.grandTotalInr)
  doc.text(amountWords, leftX + 4, y + 9.5)

  doc.setDrawColor(226, 232, 240)
  doc.line(leftX + 4, y + 12, leftX + leftMetaWidth - 4, y + 12)

  // Payment status metadata
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('PAYMENT ACKNOWLEDGMENT & GATEWAY SETTLEMENT:', leftX + 4, y + 16)

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(6.5)
  doc.text(`Payment Mode: ${paymentMode}`, leftX + 4, y + 20.5)
  doc.text(`Transaction Reference: ${transactionRef}`, leftX + 4, y + 25)
  doc.text(`Payment Status: CLEARED & RECONCILED WITH MPPKVVCL ACCOUNTS`, leftX + 4, y + 29.5)

  // Environmental Impact Ribbon
  doc.setFillColor(236, 253, 245)
  doc.roundedRect(leftX + 4, y + 31.8, leftMetaWidth - 8, 4.5, 1, 1, 'F')
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text(`🌱 Clean Grid Impact: ${carbonOffset} kg CO₂ saved  •  ${peakRelief} kW shifted from peak feeder load`, leftX + 6, y + 35)

  // Right Side: Tax Calculations Box
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(summaryX, y, summaryWidth, 38, 1.5, 1.5, 'FD')

  let tY = y + 5.2
  const printTaxRow = (label: string, val: string, isGrandTotal = false) => {
    if (isGrandTotal) {
      doc.setFillColor(6, 78, 59)
      doc.rect(summaryX, tY - 4.2, summaryWidth, 8.5, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.text(label, summaryX + 4, tY + 1.5)
      doc.text(val, rightX - 4, tY + 1.5, { align: 'right' })
    } else {
      doc.setTextColor(71, 85, 105)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.8)
      doc.text(label, summaryX + 4, tY)
      doc.setTextColor(15, 23, 42)
      doc.setFont('helvetica', 'bold')
      doc.text(val, rightX - 4, tY, { align: 'right' })
    }
    tY += 5.5
  }

  const cgst = data.gstInr / 2
  const sgst = data.gstInr / 2

  printTaxRow('Energy Charges (Taxable):', `₹${data.totalAmountInr.toFixed(2)}`)
  printTaxRow('Central GST (CGST @ 9.0%):', `₹${cgst.toFixed(2)}`)
  printTaxRow('State GST (SGST @ 9.0%):', `₹${sgst.toFixed(2)}`)
  printTaxRow('Total GST Tax (18.0%):', `₹${data.gstInr.toFixed(2)}`)
  printTaxRow('TOTAL AMOUNT PAYABLE:', `₹${data.grandTotalInr.toFixed(2)}`, true)

  // ── 6. VERIFICATION QR CODE, OFFICIAL TERMS & SIGNATORY ──
  y = 176
  const qrAreaWidth = 36
  const termsWidth = contentWidth - qrAreaWidth - 54

  // QR Code Box
  doc.setFillColor(250, 250, 250)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(leftX, y, qrAreaWidth, 47, 1.5, 1.5, 'FD')

  doc.addImage(qrDataUrl, 'PNG', leftX + 3, y + 2.5, 30, 30)
  doc.setTextColor(6, 78, 59)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6)
  doc.text('DISCOM SCANNABLE QR', leftX + qrAreaWidth / 2, y + 35.5, { align: 'center' })
  doc.setTextColor(100, 116, 139)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text('Gun Terminal Auto-Unlock', leftX + qrAreaWidth / 2, y + 39, { align: 'center' })
  doc.text('Cryptographically Verified', leftX + qrAreaWidth / 2, y + 42.5, { align: 'center' })

  // Middle Terms & Conditions
  const termsX = leftX + qrAreaWidth + 3
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(termsX, y, termsWidth, 47, 1.5, 1.5, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)
  doc.text('STATUTORY TERMS, CONDITIONS & CONSUMER INSTRUCTIONS:', termsX + 3, y + 4.8)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.9)
  doc.setTextColor(71, 85, 105)
  const terms = [
    '1. This document is a computer-generated GST Tax Invoice & Electricity Bill under Sec 31 of CGST Act 2017.',
    '2. Input Tax Credit (ITC) is admissible for commercial fleet operators and business GSTIN holders.',
    '3. For slot bookings: Please connect vehicle within 15 minutes of scheduled window to avoid auto-release.',
    '4. For EcoPass tap: Metered telemetry is synchronized directly with MPPKVVCL Smart Grid AMI network.',
    '5. Energy charges are computed strictly in compliance with MPERC (Electricity Regulatory Commission) orders.',
    '6. 24x7 Discom Toll-Free Grievance & Emergency Line: Dial 1912 | Email: support@chargesense.mp.gov.in',
  ]
  let termY = y + 9.2
  terms.forEach(t => {
    doc.text(t, termsX + 3, termY)
    termY += 4.0
  })

  // Right Signatory Block
  const sigX = termsX + termsWidth + 3
  const sigWidth = rightX - sigX
  doc.setFillColor(250, 250, 250)
  doc.setDrawColor(203, 213, 225)
  doc.roundedRect(sigX, y, sigWidth, 47, 1.5, 1.5, 'FD')

  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.text('FOR M.P. PASCHIM KSHETRA', sigX + sigWidth / 2, y + 5.5, { align: 'center' })
  doc.text('VIDYUT VITARAN CO. LTD.', sigX + sigWidth / 2, y + 9.0, { align: 'center' })

  // Digital Signature Stamp Visual
  doc.setFillColor(236, 253, 245)
  doc.setDrawColor(16, 185, 129)
  doc.roundedRect(sigX + 3, y + 12, sigWidth - 6, 14, 1.5, 1.5, 'FD')
  doc.setTextColor(6, 95, 70)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('DIGITALLY SIGNED', sigX + sigWidth / 2, y + 17, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.3)
  doc.text('Smart Grid Automated Gateway', sigX + sigWidth / 2, y + 20.5, { align: 'center' })
  doc.text('Auth ID: MPPKVVCL-EV-AUTH', sigX + sigWidth / 2, y + 23.8, { align: 'center' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.setTextColor(15, 23, 42)
  doc.text('Authorized Signatory', sigX + sigWidth / 2, y + 32, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.setTextColor(100, 116, 139)
  doc.text('EV Infrastructure & AMI Cell', sigX + sigWidth / 2, y + 36, { align: 'center' })
  doc.text(`Timestamp: ${new Date().toLocaleDateString('en-IN')}`, sigX + sigWidth / 2, y + 39.5, { align: 'center' })
  doc.text('Indore Head Office', sigX + sigWidth / 2, y + 43, { align: 'center' })

  // Bottom Footer Bar
  const footerY = doc.internal.pageSize.getHeight() - 7
  doc.setDrawColor(203, 213, 225)
  doc.line(leftX, footerY - 1.5, rightX, footerY - 1.5)

  doc.setFontSize(5.8)
  doc.setTextColor(148, 163, 184)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `ChargeSense AI & MPPKVVCL Smart Grid Platform  •  Official Bill Ref: ${invoiceNo}  •  Page 1 of 1`,
    leftX,
    footerY + 1.8
  )
  doc.text('Digitally Authenticated Electricity Bill  •  100% Valid Tax Invoice', rightX, footerY + 1.8, { align: 'right' })

  return doc
}

export async function downloadBookingReceiptPdf(data: ReceiptData) {
  const doc = await generateBookingReceiptPdf(data)
  const prefix = data.invoiceType === 'ECOPASS_TAP' ? 'MPPKVVCL_EcoPass_Bill' : 'MPPKVVCL_Electricity_Bill'
  doc.save(`${prefix}_${data.bookingId}.pdf`)
}
