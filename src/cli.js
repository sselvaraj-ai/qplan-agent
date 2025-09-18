#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const CapacityPlanningParser = require('./parser');
const CapacityAnalyzer = require('./analyzer');
const MarkdownReporter = require('./reporter');

const program = new Command();

class QPlanCLI {
  constructor() {
    this.parser = new CapacityPlanningParser();
    this.analyzer = new CapacityAnalyzer();
    this.reporter = new MarkdownReporter();
  }

  parseQuarterArg(arg) {
    if (arg.startsWith('@')) {
      const quarter = arg.substring(1).toUpperCase();

      // Validate quarter format
      if (!/^Q[1-4](-\d{4})?$/.test(quarter)) {
        throw new Error(`Invalid quarter format: ${arg}. Use @Q1, @Q2, @Q3, or @Q4`);
      }

      // If no year specified, use current year
      if (!quarter.includes('-')) {
        const currentYear = new Date().getFullYear();
        return `${quarter}-${currentYear}`;
      }

      return quarter;
    }

    throw new Error(`Quarter must start with @. Example: @Q2`);
  }

  async run(quarter, options) {
    try {
      console.log(`🔍 Analyzing capacity data for ${quarter}...`);

      // Validate inputs
      if (!options.sheet) {
        throw new Error('Capacity planning sheet path is required. Use --sheet option');
      }

      const sheetPath = path.resolve(options.sheet);
      console.log(`📊 Parsing capacity sheet: ${sheetPath}`);

      // Parse the capacity sheet
      const parsedData = this.parser.parseSheet(sheetPath);
      if (!parsedData) {
        throw new Error('Failed to parse capacity planning sheet');
      }

      console.log(`✓ Parsed ${parsedData.metadata.validRows} valid rows from ${parsedData.metadata.totalRows} total rows`);

      if (parsedData.metadata.errors.length > 0) {
        console.warn('⚠️  Parsing warnings:');
        parsedData.metadata.errors.forEach(error => console.warn(`   ${error}`));
      }

      // Analyze the data
      console.log(`🔬 Analyzing data for quarter ${quarter}...`);
      const analysisResults = this.analyzer.analyzeQuarter(parsedData, quarter);

      if (analysisResults.error) {
        console.error(`❌ ${analysisResults.error}`);
        if (analysisResults.availableQuarters) {
          console.log('Available quarters:');
          analysisResults.availableQuarters.forEach(q => console.log(`   ${q}`));
        }
        process.exit(1);
      }

      // Generate report
      const outputPath = path.resolve(options.output || 'qplan-research.md');
      console.log(`📝 Generating report: ${outputPath}`);

      const reportPath = this.reporter.generateReport(analysisResults, quarter, outputPath);

      console.log(`✅ Report generated successfully: ${reportPath}`);
      console.log('');
      console.log('📈 Summary:');
      console.log(`   Projects: ${analysisResults.executiveSummary.totalProjects}`);
      console.log(`   Dev Days: ${analysisResults.executiveSummary.totalDevDays}`);
      console.log(`   Completion Rate: ${analysisResults.executiveSummary.completionRate}%`);
      console.log(`   Capacity Utilization: ${analysisResults.capacityAnalysis.utilization}%`);

    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  }
}

// CLI Setup
program
  .name('qplan')
  .description('Quarterly planning tool that generates insights from capacity planning sheets')
  .version('1.0.0');

program
  .argument('<quarter>', 'Target quarter (e.g., @Q1, @Q2, @Q3, @Q4)')
  .option('-s, --sheet <path>', 'Path to capacity planning sheet (Excel/CSV)')
  .option('-o, --output <path>', 'Output file path', 'qplan-research.md')
  .action(async (quarter, options) => {
    const cli = new QPlanCLI();

    try {
      const parsedQuarter = cli.parseQuarterArg(quarter);
      await cli.run(parsedQuarter, options);
    } catch (error) {
      console.error(`❌ ${error.message}`);
      process.exit(1);
    }
  });

// Help examples
program.addHelpText('after', `

Examples:
  $ qplan @Q2 --sheet ./capacity-q2-2024.xlsx
  $ qplan @Q3 --sheet ./planning/q3-capacity.csv --output ./reports/q3-insights.md

Supported file formats:
  - Excel (.xlsx, .xls)
  - CSV (.csv)

Required columns in capacity sheet:
  Engineer, Project, ProjectSize, DevDays, Sprint, Type, Status, StartDate, EndDate

Optional columns:
  Holidays, PTO, Priority, Dependencies, RiskLevel, Skills
`);

// Handle slash command format
if (process.argv.length > 2 && process.argv[2].startsWith('/qplan')) {
  // Convert /qplan @Q2 --sheet file.xlsx to qplan @Q2 --sheet file.xlsx
  const args = process.argv[2].replace('/qplan', '').trim().split(/\s+/);
  process.argv = ['node', 'qplan', ...args, ...process.argv.slice(3)];
}

program.parse();

module.exports = QPlanCLI;