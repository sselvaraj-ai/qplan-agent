const fs = require('fs');

class TeamCapacityReporter {
  constructor() {}

  generateReport(analysisData, quarter, outputPath = 'qplan-research.md') {
    let markdown = this.generateHeader(quarter);

    markdown += this.generateExecutiveSummarySection(analysisData.executiveSummary);
    markdown += this.generateCapacityAnalysisSection(analysisData.capacityAnalysis);
    markdown += this.generateTeamAnalysisSection(analysisData.teamAnalysis);
    markdown += this.generateEngineerAnalysisSection(analysisData.engineerAnalysis);
    markdown += this.generateKeyInsightsSection(analysisData.keyInsights);
    markdown += this.generateRecommendationsSection(analysisData.recommendations);
    markdown += this.generateRiskAssessmentSection(analysisData.riskAssessment);
    markdown += this.generateFooter();

    fs.writeFileSync(outputPath, markdown);
    return outputPath;
  }

  generateHeader(quarter) {
    const now = new Date();
    return `# Team Capacity Planning Report - ${quarter}

*Generated on ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}*

---

`;
  }

  generateExecutiveSummarySection(data) {
    return `## Executive Summary

| Metric | Value |
|--------|-------|
| **Total Engineers** | ${data.totalEngineers} |
| **Total Dev Days** | ${data.totalDevDays} |
| **Total Holidays** | ${data.totalHolidays} days |
| **Total FTO** | ${data.totalFTO} days |
| **Total Allocated Capacity** | ${data.totalCapacity.toFixed(1)} days |
| **Total Available Capacity** | ${data.totalAvailable.toFixed(1)} days |
| **Average Utilization** | ${data.avgUtilization}% |

---

`;
  }

  generateCapacityAnalysisSection(data) {
    const overUnder = data.buffer >= 0 ? `+${data.buffer.toFixed(1)} days available` : `${data.buffer.toFixed(1)} days over-allocated`;

    return `## Capacity Analysis

### Available Capacity
- **Total Net Capacity**: ${data.totalNetCapacity} days (after holidays & FTO)
- **Holiday Impact**: ${data.holidayImpact} days
- **FTO Impact**: ${data.ftoImpact} days
- **Total Allocated**: ${data.totalAllocated.toFixed(1)} days

### Capacity Utilization
- **Overall Utilization**: ${data.utilization}% of net capacity
- **Buffer/Deficit**: ${overUnder}

---

`;
  }

  generateTeamAnalysisSection(data) {
    const teamTable = data.map(team =>
      `| ${team.team} | ${team.engineers} | ${team.totalCapacity.toFixed(1)} | ${team.availableCapacity.toFixed(1)} | ${team.avgUtilization}% | ${team.heroAllocation}% | ${team.ktloAllocation}% |`
    ).join('\n');

    return `## Team Analysis

### Team Breakdown
| Team | Engineers | Total Capacity | Available Capacity | Avg Utilization | Hero % | KTLO % |
|------|-----------|----------------|-------------------|-----------------|--------|--------|
${teamTable}

---

`;
  }

  generateEngineerAnalysisSection(data) {
    const herosList = data.heroes.map((hero, index) =>
      `${index + 1}. **${hero.engineer}** (${hero.team}): ${hero.totalCapacity.toFixed(1)} days allocated, ${hero.utilization}% utilization`
    ).join('\n');

    const overAllocatedList = data.overAllocated.length > 0
      ? data.overAllocated.map(eng => `- **${eng.engineer}** (${eng.team}): ${Math.abs(eng.availableCapacity).toFixed(1)} days over-allocated`).join('\n')
      : '- No over-allocated engineers';

    const underUtilizedList = data.underUtilized.length > 0
      ? data.underUtilized.map(eng => `- **${eng.engineer}** (${eng.team}): ${eng.utilization}% utilization`).join('\n')
      : '- No significantly under-utilized engineers';

    const workloadTable = data.workloadDistribution.slice(0, 10).map(engineer =>
      `| ${engineer.engineer} | ${engineer.team} | ${engineer.totalCapacity.toFixed(1)} | ${engineer.availableCapacity.toFixed(1)} | ${engineer.utilization}% | ${engineer.heroPercent}% | ${engineer.ktloPercent}% |`
    ).join('\n');

    return `## Engineer Analysis

### Top Contributors (Heroes)
${herosList}

### Over-Allocated Engineers
${overAllocatedList}

### Under-Utilized Engineers
${underUtilizedList}

### Workload Distribution (Top 10)
| Engineer | Team | Total Capacity | Available | Utilization | Hero % | KTLO % |
|----------|------|----------------|-----------|-------------|--------|--------|
${workloadTable}

---

`;
  }

  generateKeyInsightsSection(data) {
    const capacityInsights = data.capacity.map(insight => `- ${insight}`).join('\n');
    const teamInsights = data.team.map(insight => `- ${insight}`).join('\n');
    const allocationInsights = data.allocation.map(insight => `- ${insight}`).join('\n');

    return `## Key Insights

### Capacity Insights
${capacityInsights || '- No specific capacity insights'}

### Team Insights
${teamInsights || '- No specific team insights'}

### Allocation Insights
${allocationInsights || '- No specific allocation insights'}

---

`;
  }

  generateRecommendationsSection(data) {
    const capacityRecs = data.capacity.map(rec => `- [ ] ${rec}`).join('\n');
    const teamRecs = data.team.map(rec => `- [ ] ${rec}`).join('\n');
    const allocationRecs = data.allocation.map(rec => `- [ ] ${rec}`).join('\n');

    return `## Recommendations

### Capacity Optimization
${capacityRecs || '- [ ] No capacity optimization recommendations'}

### Team Management
${teamRecs || '- [ ] No team management recommendations'}

### Allocation Adjustments
${allocationRecs || '- [ ] No allocation adjustment recommendations'}

---

`;
  }

  generateRiskAssessmentSection(data) {
    const highRisks = data.high.map(risk => `- **${risk}**`).join('\n');
    const mediumRisks = data.medium.map(risk => `- **${risk}**`).join('\n');
    const mitigations = data.mitigation.map(mit => `- ${mit}`).join('\n');

    return `## Risk Assessment

### High Risk Items
${highRisks || '- No high risk items identified'}

### Medium Risk Items
${mediumRisks || '- No medium risk items identified'}

### Mitigation Strategies
${mitigations || '- No specific mitigation strategies required'}

---

`;
  }

  generateFooter() {
    return `
---

*Team Capacity Report generated by qplan tool*
*Data source: Team capacity planning spreadsheet*
`;
  }
}

module.exports = TeamCapacityReporter;