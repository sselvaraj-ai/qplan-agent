#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const TeamCapacityParser = require('./capacity-parser');
const TeamCapacityReporter = require('./capacity-reporter');

const program = new Command();

class CapacityCLI {
  constructor() {
    this.parser = new TeamCapacityParser();
    this.reporter = new TeamCapacityReporter();
  }

  parseQuarterArg(arg) {
    if (arg.startsWith('@')) {
      const quarter = arg.substring(1).toUpperCase();

      // For FY26 format, just use the quarter as-is
      if (quarter.match(/^Q[1-4]$/)) {
        return `${quarter}-2026`; // Assuming FY26
      }

      // Validate quarter format
      if (!/^Q[1-4](-\d{4})?$/.test(quarter)) {
        throw new Error(`Invalid quarter format: ${arg}. Use @Q1, @Q2, @Q3, or @Q4`);
      }

      return quarter;
    }

    throw new Error(`Quarter must start with @. Example: @Q1`);
  }

  async run(quarter, options) {
    try {
      console.log(`🔍 Analyzing team capacity data for ${quarter}...`);

      // Validate inputs
      if (!options.sheet) {
        throw new Error('Team capacity sheet path is required. Use --sheet option');
      }

      const sheetPath = path.resolve(options.sheet);
      console.log(`📊 Parsing team capacity sheet: ${sheetPath}`);

      // Parse the capacity sheet
      const parsedData = this.parser.parseSheet(sheetPath);
      if (!parsedData) {
        throw new Error('Failed to parse team capacity sheet');
      }

      console.log(`✓ Parsed ${parsedData.metadata.validRows} valid engineers from ${parsedData.metadata.totalRows} total rows`);

      if (parsedData.metadata.errors.length > 0) {
        console.warn('⚠️  Parsing warnings:');
        parsedData.metadata.errors.slice(0, 5).forEach(error => console.warn(`   ${error}`));
        if (parsedData.metadata.errors.length > 5) {
          console.warn(`   ... and ${parsedData.metadata.errors.length - 5} more warnings`);
        }
      }

      // Analyze the data
      console.log(`🔬 Analyzing team capacity for quarter ${quarter}...`);
      const analysisResults = this.parser.generateQuarterlyInsights(parsedData);

      // Generate report
      const outputPath = path.resolve(options.output || 'qplan-research.md');
      console.log(`📝 Generating team capacity report: ${outputPath}`);

      const reportPath = this.reporter.generateReport(analysisResults, quarter, outputPath);

      console.log(`✅ Team capacity report generated successfully: ${reportPath}`);
      console.log('');
      console.log('📈 Summary:');
      console.log(`   Engineers: ${analysisResults.executiveSummary.totalEngineers}`);
      console.log(`   Total Capacity: ${analysisResults.executiveSummary.totalCapacity.toFixed(1)} days`);
      console.log(`   Available Capacity: ${analysisResults.executiveSummary.totalAvailable.toFixed(1)} days`);
      console.log(`   Average Utilization: ${analysisResults.executiveSummary.avgUtilization}%`);

      if (analysisResults.engineerAnalysis.overAllocated.length > 0) {
        console.log(`   ⚠️  Over-allocated engineers: ${analysisResults.engineerAnalysis.overAllocated.length}`);
      }

    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  }
}

// CLI Setup
program
  .name('qplan-capacity')
  .description('Team capacity planning tool that generates insights from capacity allocation sheets')
  .version('1.0.0');

program
  .argument('<quarter>', 'Target quarter (e.g., @Q1, @Q2, @Q3, @Q4)')
  .option('-s, --sheet <path>', 'Path to team capacity sheet (CSV)')
  .option('-o, --output <path>', 'Output file path', 'qplan-research.md')
  .action(async (quarter, options) => {
    const cli = new CapacityCLI();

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
  $ node src/capacity-cli.js @Q1 --sheet ./team-capacity.csv
  $ node src/capacity-cli.js @Q2 --sheet ./CPSEngineerCapacity-FY26Q1Planner.csv --output ./reports/q1-capacity.md

Required columns in capacity sheet:
  Team, Engineer, Q1 Dev Days, Q1 Holidays, Q1 FTO Days

Optional columns:
  Role, Location, Hero %, KTLO %, TOTAL Capacity, Available Capacity

Format supported:
  - CSV files with team capacity allocation data
`);

module.exports = CapacityCLI;

// If called directly, run the CLI
if (require.main === module) {
  program.parse();
}