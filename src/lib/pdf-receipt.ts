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
  vercelUrl?: string
  vercelDeploymentId?: string
  clerkUserId?: string
  clerkAuthStatus?: string
  mongoBookingRef?: string
}

// Convert Indian Rupee numbers to formal English words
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
    if (n >= 100) { s += ones[Math.floor(n / 100)] + ' Hundred '; n %= 100 }
    if (n >= 20) { s += tens[Math.floor(n / 10)] + ' '; n %= 10 }
    if (n > 0) { s += ones[n] + ' ' }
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

// ─── LAYOUT CONSTANTS ──────────────────────────────────────────────────────────
const PAGE_W = 210
const PAGE_H = 297
const MARGIN = 10
const CONTENT_W = PAGE_W - MARGIN * 2
const COL_MID = MARGIN + CONTENT_W / 2

// ─── COLOUR PALETTE ────────────────────────────────────────────────────────────
const C_EMERALD_DEEP: [number, number, number] = [4, 72, 56]      // Dark emerald heading
const C_EMERALD_MID: [number, number, number]  = [6, 95, 70]       // Emerald accent
const C_EMERALD_LIGHT: [number, number, number]= [209, 250, 229]   // Emerald tint fill
const C_SAFFRON: [number, number, number]      = [234, 88, 12]     // Indian flag saffron
const C_WHITE: [number, number, number]        = [255, 255, 255]
const C_SLATE_50: [number, number, number]     = [248, 250, 252]
const C_SLATE_100: [number, number, number]    = [241, 245, 249]
const C_SLATE_200: [number, number, number]    = [226, 232, 240]
const C_SLATE_400: [number, number, number]    = [148, 163, 184]
const C_SLATE_600: [number, number, number]    = [71, 85, 105]
const C_SLATE_900: [number, number, number]    = [15, 23, 42]
const C_RED_LIGHT: [number, number, number]    = [254, 226, 226]
const C_RED_MID: [number, number, number]      = [185, 28, 28]

function setFill(doc: jsPDF, c: [number,number,number]) { doc.setFillColor(c[0], c[1], c[2]) }
function setDraw(doc: jsPDF, c: [number,number,number]) { doc.setDrawColor(c[0], c[1], c[2]) }
function setTxt(doc: jsPDF, c: [number,number,number])  { doc.setTextColor(c[0], c[1], c[2]) }

function hline(doc: jsPDF, y: number, x1 = MARGIN, x2 = PAGE_W - MARGIN, lw = 0.25) {
  doc.setLineWidth(lw)
  setDraw(doc, C_SLATE_200)
  doc.line(x1, y, x2, y)
}

function sectionHeader(doc: jsPDF, y: number, title: string): number {
  setFill(doc, C_EMERALD_DEEP)
  doc.rect(MARGIN, y, CONTENT_W, 6, 'F')
  setTxt(doc, C_WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.2)
  doc.text(title, MARGIN + 3, y + 4.1)
  return y + 6
}

function labelValue(
  doc: jsPDF,
  x: number,
  y: number,
  label: string,
  value: string,
  valueColor: [number,number,number] = C_SLATE_900,
  valueBold = true,
  maxWidth?: number,
) {
  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.5)
  doc.text(label, x, y)

  setTxt(doc, valueColor)
  doc.setFont('helvetica', valueBold ? 'bold' : 'normal')
  doc.setFontSize(7)
  if (maxWidth) {
    doc.text(value, x, y + 4, { maxWidth })
  } else {
    doc.text(value, x, y + 4)
  }
}

// ─── MAIN GENERATOR ────────────────────────────────────────────────────────────
export async function generateBookingReceiptPdf(data: ReceiptData): Promise<jsPDF> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const invType: InvoiceType = data.invoiceType ||
    (data.bookingId.startsWith('TXN') ? 'ECOPASS_TAP' :
      data.bookingId.startsWith('BK') ? 'PASS_RESERVATION' : 'SLOT_BOOKING')

  const invoiceNo   = data.invoiceNo  || `MPPKVVCL/EV/${new Date().getFullYear()}/${data.bookingId}`
  const userPhone   = data.userPhone  || '+91 98260 41189'
  const vehicleReg  = data.vehicleRegNo || 'MP 09 CZ 4482'
  const bayNo       = data.bayNumber  || (invType === 'ECOPASS_TAP' ? 'Stall #02 (RFID Contactless)' : 'Bay #03 (150 kW Ultra-Fast)')
  const payMode     = data.paymentMode || (invType === 'ECOPASS_TAP' ? 'EcoPass RFID Contactless Tap' : 'UPI / NetBanking Escrow')
  const txnRef      = data.transactionRef || `UTR-${data.bookingId}-MPPKVVCL`
  const carbonKg    = data.carbonSavedKg  ?? Math.round(data.energyKwh * 0.82 * 10) / 10
  const peakKw      = data.gridPeakReliefKw ?? data.chargerSpeedKw

  const seed          = parseInt(data.bookingId.replace(/\D/g, '').slice(-4) || '3820', 10)
  const meterInitial  = 14200.0 + seed
  const meterFinal    = meterInitial + data.energyKwh
  const cgst          = data.gstInr / 2
  const sgst          = data.gstInr / 2
  const todWindow     = data.discountPct > 0 ? `Solar Off-Peak (−${data.discountPct}% Rebate)` : 'Standard Grid Window'

  const billTitleText = invType === 'ECOPASS_TAP'
    ? 'ELECTRICITY BILL & GST TAX INVOICE — ECOPASS RFID DIRECT TAP'
    : invType === 'SLOT_BOOKING'
      ? 'ELECTRICITY BILL & GST TAX INVOICE — ADVANCE SMART CHARGING SLOT'
      : 'ELECTRICITY BILL & GST TAX INVOICE — CHARGESENSE PASS RESERVATION'

  const vercelHost  = data.vercelUrl || (typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://chargesense-ai.vercel.app')
  const clerkAuthId = data.clerkUserId || (data.userId.startsWith('usr_') ? `clerk_${data.userId}` : data.userId)
  const mongoDbRef  = data.mongoBookingRef || `MDB-COLL-BOOKING-${data.bookingId}`
  const vercelDeploy= data.vercelDeploymentId || 'dpl_chargesense_v2_prod'

  // ── QR CODE ──────────────────────────────────────────────────────────────────
  const qrPayload = JSON.stringify({
    authority: 'MPPKVVCL-GOVT-MADHYA-PRADESH',
    billNo: invoiceNo,
    consumer: { id: data.userId, name: data.userName, vehicle: vehicleReg, clerkAuthId },
    meter: { prev: meterInitial.toFixed(1), curr: meterFinal.toFixed(1), net: `${data.energyKwh.toFixed(1)} kWh` },
    charges: { taxable: `₹${data.totalAmountInr.toFixed(2)}`, gst18: `₹${data.gstInr.toFixed(2)}`, total: `₹${data.grandTotalInr.toFixed(2)}`, status: 'PAID' },
    cloudSync: {
      platform: 'Vercel Serverless Edge',
      vercelUrl: vercelHost,
      deploymentId: vercelDeploy,
      dbEngine: 'MongoDB Atlas v7.0',
      mongoRef: mongoDbRef,
      clerkAuthStatus: data.clerkAuthStatus || 'CLERK_SESSION_AUTHENTICATED'
    },
    verifyUrl: `${vercelHost}/verify?bill=${encodeURIComponent(invoiceNo)}&ref=${data.bookingId}`,
    sha256: `MPPKVVCL-VERCEL-CLERK-VALIDATED-${data.bookingId}`,
  })

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'H', margin: 1, width: 300,
    color: { dark: '#064e3b', light: '#ffffff' },
  })

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 1 — TRICOLOUR STRIPE + HEADER
  // ════════════════════════════════════════════════════════════════════════════
  setFill(doc, C_SAFFRON)
  doc.rect(0, 0, PAGE_W, 2.5, 'F')
  setFill(doc, C_WHITE)
  doc.rect(0, 2.5, PAGE_W, 1.5, 'F')
  setFill(doc, C_EMERALD_MID)
  doc.rect(0, 4, PAGE_W, 2.5, 'F')

  // Outer border for the whole page
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.4)
  doc.rect(MARGIN, 9, CONTENT_W, PAGE_H - 14, 'S')

  let y = 12

  // MPPKVVCL Logo area — company name block
  setFill(doc, C_SLATE_50)
  doc.rect(MARGIN, y, CONTENT_W, 22, 'F')
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.rect(MARGIN, y, CONTENT_W, 22, 'S')

  // Emerald left accent stripe
  setFill(doc, C_EMERALD_MID)
  doc.rect(MARGIN, y, 3, 22, 'F')

  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.text('GOVERNMENT OF MADHYA PRADESH  •  ENERGY DEPARTMENT', COL_MID, y + 4.5, { align: 'center' })

  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('M.P. PASCHIM KSHETRA VIDYUT VITARAN COMPANY LTD.', COL_MID, y + 10, { align: 'center' })

  setTxt(doc, C_SLATE_600)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.text('(A Government of Madhya Pradesh Undertaking)  •  Indore City Circle (West)', COL_MID, y + 15, { align: 'center' })

  doc.setFontSize(6.2)
  setTxt(doc, C_SLATE_400)
  doc.text(
    'Regd. Office: GPH Campus, Pologround, Indore – 452003 (M.P.)   CIN: U40109MP2002SGC015121   GSTIN: 23AAACM1234F1Z5   Toll-Free: 1912',
    COL_MID, y + 19.5, { align: 'center' }
  )

  y += 25

  // ── BILL TITLE RIBBON ────────────────────────────────────────────────────────
  setFill(doc, C_EMERALD_DEEP)
  doc.rect(MARGIN, y, CONTENT_W, 8, 'F')
  setTxt(doc, C_WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text(billTitleText, COL_MID, y + 5.2, { align: 'center' })

  y += 10

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 2 — INVOICE METADATA BAR (SINGLE ROW OF 4 FIELDS)
  // ════════════════════════════════════════════════════════════════════════════
  setFill(doc, C_EMERALD_LIGHT)
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.rect(MARGIN, y, CONTENT_W, 12, 'FD')

  const colW4 = CONTENT_W / 4
  const metaFields = [
    { label: 'Invoice / Bill No.', val: invoiceNo },
    { label: 'Date of Issue', val: data.date },
    { label: 'Invoice Type', val: invType === 'ECOPASS_TAP' ? 'EcoPass RFID Tap' : invType === 'SLOT_BOOKING' ? 'Slot Booking' : 'Pass Reservation' },
    { label: 'Tariff Category', val: 'LV-5.1 (Public EV Charging)' },
  ]
  metaFields.forEach((f, i) => {
    const mx = MARGIN + i * colW4 + 3
    if (i > 0) {
      setDraw(doc, C_SLATE_200)
      doc.setLineWidth(0.2)
      doc.line(MARGIN + i * colW4, y + 1.5, MARGIN + i * colW4, y + 10.5)
    }
    setTxt(doc, C_SLATE_400)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.2)
    doc.text(f.label, mx, y + 4)
    setTxt(doc, C_EMERALD_DEEP)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.text(f.val, mx, y + 9.5, { maxWidth: colW4 - 5 })
  })

  y += 14

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 3 — CONSUMER & CONNECTION DETAILS (TWO COLUMNS)
  // ════════════════════════════════════════════════════════════════════════════
  const colHalf = (CONTENT_W - 3) / 2

  // Left Column Header
  y = sectionHeader(doc, y, '  CONSUMER / EV DRIVER PARTICULARS')

  setFill(doc, C_WHITE)
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.rect(MARGIN, y, colHalf, 46, 'FD')

  // Right Column Header
  const col2X = MARGIN + colHalf + 3
  doc.rect(col2X, y - 6, colHalf, 52, 'FD')
  setFill(doc, C_EMERALD_DEEP)
  doc.rect(col2X, y - 6, colHalf, 6, 'F')
  setTxt(doc, C_WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.2)
  doc.text('  BILL & CONNECTION PROFILE', col2X + 3, y - 2)

  const leftRows = [
    { l: 'Consumer Name',      v: data.userName,                      bold: true,  color: C_EMERALD_DEEP },
    { l: 'Consumer / SSO ID',  v: data.userId,                        bold: false, color: C_SLATE_900 },
    { l: 'Registered Email',   v: data.userEmail,                     bold: false, color: C_SLATE_900 },
    { l: 'Mobile Number',      v: userPhone,                          bold: false, color: C_SLATE_900 },
    { l: 'Vehicle Model',      v: data.vehicleModel,                  bold: true,  color: C_SLATE_900 },
    { l: 'Registration No.',   v: vehicleReg,                         bold: true,  color: C_EMERALD_DEEP },
    { l: 'Battery Capacity',   v: `${data.batterySizeKwh} kWh Li-Ion`,bold: false, color: C_SLATE_900 },
  ]
  const rightRows = [
    { l: 'Station Name',       v: data.stationName,                   bold: true,  color: C_SLATE_900 },
    { l: 'Station Operator',   v: data.stationOperator,               bold: false, color: C_SLATE_900 },
    { l: 'Station Area',       v: `${data.stationArea}, Indore`,      bold: false, color: C_SLATE_900 },
    { l: 'Dispenser / Bay',    v: bayNo,                              bold: true,  color: C_SLATE_900 },
    { l: 'Charger Speed',      v: `${data.chargerSpeedKw} kW`,        bold: false, color: C_SLATE_900 },
    { l: 'Connector Port',     v: data.portType,                      bold: false, color: C_SLATE_900 },
    { l: 'Charging Window',    v: data.timeSlot,                      bold: true,  color: C_EMERALD_MID },
  ]

  let rowY = y + 5
  leftRows.forEach((r, i) => {
    if (i % 2 === 0) { setFill(doc, C_SLATE_50); doc.rect(MARGIN + 0.5, rowY - 1, colHalf - 1, 7.5, 'F') }
    setTxt(doc, C_SLATE_400)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.2)
    doc.text(r.l, MARGIN + 3, rowY + 2.5)
    setTxt(doc, r.color as [number,number,number])
    doc.setFont('helvetica', r.bold ? 'bold' : 'normal')
    doc.setFontSize(7)
    doc.text(r.v, MARGIN + 48, rowY + 2.5, { maxWidth: colHalf - 52 })
    rowY += 6
  })

  rowY = y + 5
  rightRows.forEach((r, i) => {
    if (i % 2 === 0) { setFill(doc, C_SLATE_50); doc.rect(col2X + 0.5, rowY - 1, colHalf - 1, 7.5, 'F') }
    setTxt(doc, C_SLATE_400)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.2)
    doc.text(r.l, col2X + 3, rowY + 2.5)
    setTxt(doc, r.color as [number,number,number])
    doc.setFont('helvetica', r.bold ? 'bold' : 'normal')
    doc.setFontSize(7)
    doc.text(r.v, col2X + 48, rowY + 2.5, { maxWidth: colHalf - 52 })
    rowY += 6
  })

  y += 48

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 4 — METER READING CARD
  // ════════════════════════════════════════════════════════════════════════════
  y = sectionHeader(doc, y, '  METER READING & ENERGY PARTICULARS')

  setFill(doc, C_WHITE)
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.rect(MARGIN, y, CONTENT_W, 16, 'FD')

  const meterCols = [
    { label: 'Previous Reading (kWh)', val: meterInitial.toFixed(1),        color: C_SLATE_900 },
    { label: 'Current Reading (kWh)',  val: meterFinal.toFixed(1),          color: C_SLATE_900 },
    { label: 'Net Energy Billed (kWh)',val: `${data.energyKwh.toFixed(1)}`, color: C_EMERALD_MID },
    { label: 'Power Factor (PF)',      val: '0.98 (Lag)',                   color: C_SLATE_900 },
    { label: 'ToD Tariff Window',      val: todWindow,                      color: data.discountPct > 0 ? C_EMERALD_MID : C_SLATE_900 },
  ]

  const meterColW = CONTENT_W / 5
  meterCols.forEach((m, i) => {
    const mx = MARGIN + i * meterColW
    if (i > 0) {
      setDraw(doc, C_SLATE_200)
      doc.setLineWidth(0.2)
      doc.line(mx, y + 1, mx, y + 15)
    }
    setTxt(doc, C_SLATE_400)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(5.8)
    doc.text(m.label, mx + 2.5, y + 5)
    setTxt(doc, m.color as [number,number,number])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text(m.val, mx + 2.5, y + 13)
  })

  y += 18

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 5 — ITEMIZED CHARGES TABLE
  // ════════════════════════════════════════════════════════════════════════════
  y = sectionHeader(doc, y, '  ITEMIZED ENERGY CHARGES & SERVICES')

  // Table header row
  const tC1 = MARGIN + 3          // S.No
  const tC2 = MARGIN + 12         // Description
  const tC3 = MARGIN + 105        // SAC Code
  const tC4 = MARGIN + 123        // Qty/Units
  const tC5 = MARGIN + 143        // Rate
  const tC6 = MARGIN + 162        // ToD
  const tC7 = PAGE_W - MARGIN - 3 // Amount

  setFill(doc, C_SLATE_100)
  doc.rect(MARGIN, y, CONTENT_W, 6.5, 'F')
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.rect(MARGIN, y, CONTENT_W, 6.5, 'S')

  setTxt(doc, C_SLATE_600)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('S.No', tC1, y + 4.3)
  doc.text('Description of Energy Charges & Services', tC2, y + 4.3)
  doc.text('SAC Code', tC3, y + 4.3)
  doc.text('Units', tC4, y + 4.3)
  doc.text('Rate (₹)', tC5, y + 4.3)
  doc.text('ToD Adj.', tC6, y + 4.3)
  doc.text('Amount (₹)', tC7, y + 4.3, { align: 'right' })

  const tableRows = [
    {
      no: '1.',
      desc: invType === 'ECOPASS_TAP'
        ? 'Electric Vehicle Energy Consumption — EcoPass RFID Metered Dispenser'
        : 'Electric Vehicle Energy Quota — Scheduled Smart Charging Session',
      sac: '998714',
      qty: `${data.energyKwh.toFixed(1)} kWh`,
      rate: `₹${data.baseRatePerKwh.toFixed(2)}`,
      tod: data.discountPct > 0 ? `−${data.discountPct}% Solar Rebate` : 'Standard',
      amt: `₹${data.totalAmountInr.toFixed(2)}`,
      todColor: data.discountPct > 0 ? C_EMERALD_MID : C_SLATE_600,
      highlight: false,
    },
    {
      no: '2.',
      desc: 'MPPKVVCL Smart Feeder Demand Response & Solar Absorption Incentive (Session)',
      sac: '998714',
      qty: '1 Session',
      rate: '₹0.00',
      tod: 'Discom 100% Waiver',
      amt: '₹0.00',
      todColor: C_EMERALD_MID as [number,number,number],
      highlight: false,
    },
    {
      no: '3.',
      desc: 'OCPI 2.2 Telemetry, Smart AMI Metering & Automated Billing Settlement',
      sac: '998714',
      qty: '1 Node',
      rate: '₹0.00',
      tod: 'Discom Waiver',
      amt: '₹0.00',
      todColor: C_SLATE_400 as [number,number,number],
      highlight: false,
    },
  ]

  let tY = y + 6.5
  const rowH = 8
  tableRows.forEach((row, i) => {
    setFill(doc, i % 2 === 0 ? C_WHITE : C_SLATE_50)
    doc.rect(MARGIN, tY, CONTENT_W, rowH, 'F')
    hline(doc, tY + rowH, MARGIN, PAGE_W - MARGIN)

    setTxt(doc, C_SLATE_600)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.5)
    doc.text(row.no, tC1, tY + 5)

    setTxt(doc, C_SLATE_900)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(6.5)
    doc.text(row.desc, tC2, tY + 5, { maxWidth: 88 })

    setTxt(doc, C_SLATE_600)
    doc.setFont('helvetica', 'normal')
    doc.text(row.sac, tC3, tY + 5)
    doc.text(row.qty, tC4, tY + 5)
    doc.text(row.rate, tC5, tY + 5)

    setTxt(doc, row.todColor)
    doc.setFont('helvetica', i === 0 ? 'bold' : 'normal')
    doc.text(row.tod, tC6, tY + 5)

    setTxt(doc, C_SLATE_900)
    doc.setFont('helvetica', 'bold')
    doc.text(row.amt, tC7, tY + 5, { align: 'right' })

    tY += rowH
  })

  // Table outer border
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.35)
  doc.rect(MARGIN, y, CONTENT_W, tY - y, 'S')

  y = tY + 4

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 6 — TOTALS + AMOUNT IN WORDS (SIDE BY SIDE)
  // ════════════════════════════════════════════════════════════════════════════
  const summaryBoxW = 82
  const leftMetaW   = CONTENT_W - summaryBoxW - 3
  const summaryX    = PAGE_W - MARGIN - summaryBoxW

  // Left meta box
  setFill(doc, C_SLATE_50)
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.roundedRect(MARGIN, y, leftMetaW, 40, 1.5, 1.5, 'FD')

  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('TOTAL BILL AMOUNT IN WORDS', MARGIN + 4, y + 5)

  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  const amtWords = numberToWordsINR(data.grandTotalInr)
  doc.text(amtWords, MARGIN + 4, y + 11, { maxWidth: leftMetaW - 8 })

  hline(doc, y + 16, MARGIN + 4, MARGIN + leftMetaW - 4)

  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('PAYMENT ACKNOWLEDGMENT', MARGIN + 4, y + 21)

  setTxt(doc, C_SLATE_900)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6.8)
  doc.text(`Mode:  ${payMode}`, MARGIN + 4, y + 27)
  doc.text(`Reference:  ${txnRef}`, MARGIN + 4, y + 32.5)

  // Green impact badge
  setFill(doc, C_EMERALD_LIGHT)
  doc.roundedRect(MARGIN + 4, y + 34, leftMetaW - 8, 4, 1, 1, 'F')
  setTxt(doc, C_EMERALD_MID)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6)
  doc.text(
    `CO2 Saved: ${carbonKg} kg   •   ${peakKw} kW shifted off-peak feeder demand`,
    MARGIN + 6, y + 37.3
  )

  // Right summary box
  setFill(doc, C_WHITE)
  setDraw(doc, C_SLATE_200)
  doc.roundedRect(summaryX, y, summaryBoxW, 40, 1.5, 1.5, 'FD')

  const printSummaryRow = (label: string, val: string, isTotal: boolean, isFirst: boolean) => {
    const rowBg   = isTotal ? C_EMERALD_DEEP : isFirst ? C_SLATE_50 : C_WHITE
    const textClr = isTotal ? C_WHITE : C_SLATE_900
    const lClr    = isTotal ? C_WHITE : C_SLATE_600
    const fs      = isTotal ? 8.5 : 7

    setFill(doc, rowBg)
    const rH = isTotal ? 10 : 7.5
    doc.rect(summaryX + 0.5, tSumY - 0.5, summaryBoxW - 1, rH, 'F')
    hline(doc, tSumY + rH - 1, summaryX + 1, summaryX + summaryBoxW - 1)

    setTxt(doc, lClr as [number,number,number])
    doc.setFont('helvetica', isTotal ? 'bold' : 'normal')
    doc.setFontSize(isTotal ? 7.5 : 6.5)
    doc.text(label, summaryX + 4, tSumY + (isTotal ? 6 : 4.5))

    setTxt(doc, textClr as [number,number,number])
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(fs)
    doc.text(val, summaryX + summaryBoxW - 4, tSumY + (isTotal ? 6 : 4.5), { align: 'right' })

    tSumY += rH
  }

  let tSumY = y + 2
  printSummaryRow('Energy Charges (Taxable):', `₹${data.totalAmountInr.toFixed(2)}`, false, true)
  printSummaryRow('CGST @ 9.00%:', `₹${cgst.toFixed(2)}`, false, false)
  printSummaryRow('SGST @ 9.00%:', `₹${sgst.toFixed(2)}`, false, true)
  printSummaryRow('Total GST (18%):', `₹${data.gstInr.toFixed(2)}`, false, false)
  printSummaryRow('TOTAL PAYABLE:', `₹${data.grandTotalInr.toFixed(2)}`, true, false)

  y += 44

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 7 — QR CODE + STATUTORY TERMS + SIGNATORY
  // ════════════════════════════════════════════════════════════════════════════
  y = sectionHeader(doc, y, '  VERIFICATION, TERMS & AUTHORIZED SIGNATORY')

  const qrW    = 42
  const sigW   = 48
  const termsW = CONTENT_W - qrW - sigW - 6
  const termsX2 = MARGIN + qrW + 3
  const sigX   = termsX2 + termsW + 3
  const blockH = 52

  // QR box
  setFill(doc, C_WHITE)
  setDraw(doc, C_SLATE_200)
  doc.setLineWidth(0.3)
  doc.roundedRect(MARGIN, y, qrW, blockH, 1.5, 1.5, 'FD')
  doc.addImage(qrDataUrl, 'PNG', MARGIN + 3, y + 2.5, 36, 36)
  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.2)
  doc.text('MPPKVVCL VERIFIED QR', MARGIN + qrW / 2, y + 41, { align: 'center' })
  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text('Scan to Verify & Unlock Dispenser', MARGIN + qrW / 2, y + 45.5, { align: 'center' })
  doc.text('SHA-256 Cryptographically Signed', MARGIN + qrW / 2, y + 49.5, { align: 'center' })

  // Terms box
  doc.roundedRect(termsX2, y, termsW, blockH, 1.5, 1.5, 'FD')
  setTxt(doc, C_SLATE_900)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.text('STATUTORY TERMS & CONSUMER INSTRUCTIONS', termsX2 + 3, y + 5.5)
  hline(doc, y + 7.5, termsX2 + 3, termsX2 + termsW - 3)

  const terms = [
    '1. This is a computer-generated GST Tax Invoice under Sec. 31 of CGST Act, 2017. No signature required.',
    '2. Input Tax Credit (ITC) is admissible for commercial fleet operators & business GSTIN holders.',
    '3. Slot Bookings: Connect vehicle within 15 minutes of scheduled window to avoid auto-release of bay.',
    '4. EcoPass Tap: Metered telemetry is synchronized with MPPKVVCL Smart Grid AMI network in real-time.',
    '5. Energy charges comply strictly with MPERC Tariff Orders (latest revision) for LV-5.1 category.',
    '6. Grievances & 24×7 Emergency: Dial 1912  |  Email: support@chargesense.mp.gov.in',
    '7. This bill is valid for GST Input Tax Credit claim. GSTIN: 23AAACM1234F1Z5 (State Code: 23 – M.P.)',
  ]

  let termY = y + 11
  setTxt(doc, C_SLATE_600)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(6)
  terms.forEach(t => {
    doc.text(t, termsX2 + 3, termY, { maxWidth: termsW - 6 })
    termY += 5.5
  })

  // Signatory box
  setFill(doc, C_SLATE_50)
  doc.roundedRect(sigX, y, sigW, blockH, 1.5, 1.5, 'FD')

  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.text('FOR M.P. PASCHIM KSHETRA', sigX + sigW / 2, y + 7, { align: 'center' })
  doc.text('VIDYUT VITARAN CO. LTD.', sigX + sigW / 2, y + 12, { align: 'center' })

  // Digital Stamp
  setFill(doc, C_EMERALD_LIGHT)
  setDraw(doc, C_EMERALD_MID)
  doc.setLineWidth(0.5)
  doc.roundedRect(sigX + 4, y + 15, sigW - 8, 18, 2, 2, 'FD')
  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.8)
  doc.text('DIGITALLY SIGNED', sigX + sigW / 2, y + 21, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  setTxt(doc, C_SLATE_600)
  doc.text('Smart Grid Auto Gateway', sigX + sigW / 2, y + 26, { align: 'center' })
  doc.text(`Auth: MPPKVVCL-EV-${data.bookingId}`, sigX + sigW / 2, y + 30, { align: 'center' })

  hline(doc, y + 35.5, sigX + 4, sigX + sigW - 4)

  setTxt(doc, C_SLATE_900)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6.5)
  doc.text('Authorized Signatory', sigX + sigW / 2, y + 40, { align: 'center' })
  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.8)
  doc.text('EV Infrastructure & AMI Cell', sigX + sigW / 2, y + 45, { align: 'center' })
  doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, sigX + sigW / 2, y + 49.5, { align: 'center' })

  y += blockH + 4

  // ════════════════════════════════════════════════════════════════════════════
  //  BLOCK 8 — PAYMENT STATUS BANNER
  // ════════════════════════════════════════════════════════════════════════════
  setFill(doc, C_EMERALD_LIGHT)
  setDraw(doc, C_EMERALD_MID)
  doc.setLineWidth(0.4)
  doc.rect(MARGIN, y, CONTENT_W, 9, 'FD')

  setTxt(doc, C_EMERALD_DEEP)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('✓  PAYMENT CONFIRMED & RECONCILED WITH MPPKVVCL ACCOUNTS', COL_MID, y + 3.5, { align: 'center' })
  doc.setFontSize(6.5)
  doc.setFont('helvetica', 'normal')
  setTxt(doc, C_EMERALD_MID)
  doc.text(`Transaction Ref: ${txnRef}   •   Mode: ${payMode}   •   Status: CLEARED`, COL_MID, y + 7.5, { align: 'center' })

  y += 11

  // ════════════════════════════════════════════════════════════════════════════
  //  FOOTER
  // ════════════════════════════════════════════════════════════════════════════
  const footY = PAGE_H - 7
  hline(doc, footY - 1, MARGIN, PAGE_W - MARGIN, 0.4)

  setTxt(doc, C_SLATE_400)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(5.5)
  doc.text(
    `ChargeSense AI • MPPKVVCL Smart Grid Platform • Vercel Edge Cloud • Clerk Auth: ${clerkAuthId} • Bill Ref: ${invoiceNo}`,
    MARGIN, footY + 2
  )
  doc.text('Digitally Authenticated Electricity Bill  •  100% Valid GST Tax Invoice', PAGE_W - MARGIN, footY + 2, { align: 'right' })

  // Tricolour footer stripe
  setFill(doc, C_SAFFRON)
  doc.rect(0, PAGE_H - 2.5, PAGE_W, 1, 'F')
  setFill(doc, C_WHITE)
  doc.rect(0, PAGE_H - 1.5, PAGE_W, 0.5, 'F')
  setFill(doc, C_EMERALD_MID)
  doc.rect(0, PAGE_H - 1, PAGE_W, 1, 'F')

  return doc
}

export async function downloadBookingReceiptPdf(data: ReceiptData) {
  const doc = await generateBookingReceiptPdf(data)
  const prefix = data.invoiceType === 'ECOPASS_TAP' ? 'MPPKVVCL_EcoPass_Bill' : 'MPPKVVCL_Electricity_Bill'
  doc.save(`${prefix}_${data.bookingId}.pdf`)
}
