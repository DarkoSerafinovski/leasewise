import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Simulation } from '../../../../common/entities/simulation.entity';
import PDFDocument from 'pdfkit';
import { AssetType } from 'src/common/entities/asset.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

const productTypeLabels: Record<string, string> = {
  OPERATING_LEASE: 'Operativni lizing',
  FINANCIAL_LEASE: 'Finansijski lizing',
  CASH_LOAN: 'Keš kredit',
  MORTGAGE: 'Stambeni kredit (Hipoteka)',
};

@Injectable()
export class ExportSimulationPdfHandler {
  constructor(
    @InjectRepository(Simulation)
    private readonly simulationRepo: Repository<Simulation>,
  ) {}

  async execute(
    simulationId: string,
    userId: string,
    customFilename?: string,
  ): Promise<{ doc: PDFKit.PDFDocument; filename: string }> {
    const simulation = await this.simulationRepo.findOne({
      where: { id: simulationId },
      relations: [
        'asset',
        'product',
        'portfolio',
        'result',
        'selfFundingProgram',
      ],
    });

    if (!simulation) {
      throw new EntityNotFoundException('Simulacija', simulationId);
    }

    if (simulation.user_id !== userId) {
      throw new ForbiddenException('Nemate pristup ovoj simulaciji.');
    }

    const fileName = customFilename
      ? `${customFilename}.pdf`
      : `Simulacija_${simulation.asset?.name || 'Investicija'}_${simulationId.slice(0, 8)}.pdf`;

    // Podešavanje PDF dokumenta
    const doc = new PDFDocument({
      margin: 30,
      size: 'A4',
      bufferPages: true,
    });

    const pageWidth = doc.page.width - 60; // 30 leva + 30 desna margina

    const drawRow = (label: string, value: string, isAlternate = false) => {
      const currentY = doc.y;

      if (isAlternate) {
        doc.rect(30, currentY - 1, pageWidth, 13).fill('#F8FAFC');
      }

      doc
        .fontSize(8)
        .fillColor('#475569')
        .font('Helvetica')
        .text(label, 35, currentY, { width: 260 });
      doc
        .fontSize(8)
        .fillColor('#0F172A')
        .font('Helvetica-Bold')
        .text(value, 300, currentY, { width: 250, align: 'right' });
      doc.font('Helvetica');
      doc.moveDown(0.55);
    };

    // --- ZAGLAVLJE ---
    doc.rect(30, 30, pageWidth, 35).fill('#0F172A');
    doc
      .fillColor('#FFFFFF')
      .fontSize(13)
      .font('Helvetica-Bold')
      .text('LEASEWISE', 45, 41);
    doc
      .fontSize(8)
      .font('Helvetica')
      .text('FINANSIJSKI IZVESTAJ SIMULACIJE', 45, 53, {
        align: 'right',
        width: pageWidth - 30,
      });
    doc.moveDown(1.5);

    // --- META PODACI ---
    doc.fontSize(7.5).fillColor('#64748B');
    doc.text(
      `DATUM KREIRANJA: ${new Date(simulation.createdAt).toLocaleString()}`,
      30,
      doc.y,
      { align: 'right' },
    );
    doc.moveDown(0.6);

    // --- SEKCIJA 1: OSNOVNI PODACI O INVESTICIJI ---
    doc
      .fontSize(9.5)
      .font('Helvetica-Bold')
      .fillColor('#1E293B')
      .text('1. OSNOVNI PODACI O INVESTICIJI');
    doc.moveDown(0.3);

    drawRow('Tip simulacije', simulation.simulationType.toUpperCase(), false);
    drawRow('Naziv imovine / sredstva', simulation.asset?.name || 'N/A', true);
    drawRow(
      'Tip imovine',
      simulation.asset?.asset_type === AssetType.VEHICLE
        ? 'Vozilo'
        : 'Nekretnina',
      false,
    );
    drawRow(
      'Osnovna cena imovine',
      `${simulation.asset?.base_price || '0'} ${simulation.asset?.currency || 'EUR'}`,
      true,
    );
    const rawType = simulation.product?.product_type;
    const displayType =
      (rawType && productTypeLabels[rawType]) || rawType || 'N/A';

    drawRow('Finansijski proizvod', displayType, false);
    drawRow('Izabrani portfolio', simulation.portfolio?.name || 'N/A', true);
    drawRow('Procenat ucesca', `${simulation.down_payment_pct}%`, false);
    drawRow('Rok otplate', `${simulation.loanTermMonths} meseci`, true);
    doc.moveDown(0.5);

    // --- SEKCIJA 2: FINANSIJSKI REZULTATI ---
    if (simulation.result) {
      const res = simulation.result;

      doc
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .fillColor('#1E293B')
        .text('2. FINANSIJSKI REZULTATI I ANALIZA');
      doc.moveDown(0.3);

      drawRow('Mesecna rata', `${res.monthlyPayment} EUR`, false);
      drawRow('Ukupno ucesce', `${res.totalDownPayment} EUR`, true);
      drawRow(
        'Ukupno uplaceno ratama',
        `${res.totalInstallmentsPaid} EUR`,
        false,
      );
      drawRow('Ukupna kamata banci', `${res.totalInterest} EUR`, true);
      drawRow(
        'Ukupno placeno banci (ucesce + rate)',
        `${res.totalPaidToBank} EUR`,
        false,
      );
      drawRow('Ukupan izdatak iz dzepa', `${res.totalOutOfPocket} EUR`, true);
      drawRow(
        'Pokriveno iz investicija',
        `${res.totalFromInvestments} EUR`,
        false,
      );
      drawRow(
        'Pocetno ulozeno u portfolio',
        `${res.initialPortfolioValue} EUR`,
        true,
      );
      drawRow(
        'Konacna vrednost portfolija',
        `${res.finalPortfolioValue} EUR`,
        false,
      );
      drawRow(
        'Ostvareni profit portfolija',
        `${res.portfolioProfit} EUR`,
        true,
      );
      drawRow('Neto finansijska korist', `${res.netBenefit} EUR`, false);

      doc.moveDown(0.5);
    }

    // --- SEKCIJA 3: SELF-FUNDING PROGRAM DETALJI ---
    if (simulation.selfFundingProgram) {
      const sf = simulation.selfFundingProgram;

      doc
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .fillColor('#1E293B')
        .text('3. SELF-FUNDING PROGRAM - DETALJI');
      doc.moveDown(0.3);

      drawRow('Korisceni mesecni bafer', `${sf.bufferMonths} meseci`, false);
      drawRow('Vrednost pocetnog bafera', `${sf.bufferValue} EUR`, true);
      drawRow(
        'Potpuno samoodrziv (Self-Sustained)',
        sf.isFullySelfSustained ? 'DA' : 'NE',
        false,
      );
      drawRow(
        'Mesec praznjenja portfolija',
        sf.depletedMonth ? `${sf.depletedMonth}. mesec` : 'Nije se ispraznio',
        true,
      );

      doc.moveDown(0.5);
    }

    // --- ZKLJUČAK / PORUKA ---
    if (simulation.result?.message) {
      doc
        .fontSize(8.5)
        .font('Helvetica-Oblique')
        .fillColor('#0369A1')
        .text(`Napomena: ${simulation.result.message}`, 35, doc.y, {
          width: pageWidth - 10,
        });
    }

    // --- PODNOŽJE (FOOTER FIKSIRAN NA STRANI) ---
    doc.switchToPage(0);
    doc.fontSize(7.5).fillColor('#94A3B8');
    const footerY = doc.page.height - 25;

    doc.text(
      'LeaseWise Platforma - Poverljivi finansijski izveštaj',
      30,
      footerY,
      { align: 'left', lineBreak: false },
    );
    doc.text('Strana 1 od 1', 30, footerY, {
      align: 'right',
      width: pageWidth,
      lineBreak: false,
    });

    return { doc, filename: fileName };
  }
}
