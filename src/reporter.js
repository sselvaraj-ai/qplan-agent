const fs = require('fs');

class MarkdownReporter {
  constructor() {
    this.template = {
      executiveSummary: this.generateExecutiveSummarySection,
      capacityAnalysis: this.generateCapacityAnalysisSection,
      projectAllocation: this.generateProjectAllocationSection,
      sprintPlanning: this.generateSprintPlanningSection,
      engineerAnalysis: this.generateEngineerAnalysisSection,
      keyInsights: this.generateKeyInsightsSection,
      recommendations: this.generateRecommendationsSection,
      riskAssessment: this.generateRiskAssessmentSection
    };
  }

  generateReport(analysisData, quarter, outputPath = 'qplan-research.md') {
    if (analysisData.error) {
      return this.generateErrorReport(analysisData, outputPath);
    }

    let markdown = this.generateHeader(quarter);

    Object.entries(this.template).forEach(([section, generator]) => {
      if (analysisData[section]) {
        markdown += generator.call(this, analysisData[section]);
      }
    });

    markdown += this.generateFooter();

    fs.writeFileSync(outputPath, markdown);
    return outputPath;
  }

  generateErrorReport(errorData, outputPath) {
    const markdown = `# Quarterly Planning Report - Error

## Error
${errorData.error}

${errorData.availableQuarters ? `
## Available Quarters
${errorData.availableQuarters.map(q => `- ${q}`).join('\n')}
` : ''}

Please check your input data and try again.
`;

    fs.writeFileSync(outputPath, markdown);
    return outputPath;
  }

  generateHeader(quarter) {
    const now = new Date();
    return `# Quarterly Planning Report - ${quarter}

*Generated on ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}*

---

`;
  }

  generateExecutiveSummarySection(data) {
    return `## Executive Summary

| Metric | Value |
|--------|-------|
| **Total Projects** | ${data.totalProjects} |
| **Total Dev Days** | ${data.totalDevDays} |
| **Total Story Points** | ${data.totalStoryPoints} |
| **Completed Projects** | ${data.completedProjects} |
| **Completion Rate** | ${data.completionRate}% |

---

`;
  }

  generateCapacityAnalysisSection(data) {
    const overUnder = data.buffer >= 0 ? `+${data.buffer} days buffer` : `${data.buffer} days over-allocated`;

    return `## Capacity Analysis

### Available Capacity
- **Total Dev Days**: ${data.totalDevDays} days
- **Holiday Impact**: ${data.holidayImpact} days (${data.holidayPercentage}%)
- **PTO Impact**: ${data.ptoImpact} days (${data.ptoPercentage}%)
- **Net Available**: ${data.netAvailable} days

### Capacity Utilization
- **Allocated**: ${data.allocated} days (${data.utilization}% of available)
- **Over/Under Allocation**: ${overUnder}

---

`;
  }

  generateProjectAllocationSection(data) {
    const sizeTable = data.bySize.map(size =>
      `| ${size.size} | ${size.projects} | ${size.totalDays} | ${size.percentage}% |`
    ).join('\n');

    const typeList = data.byType.map(type =>
      `- **${type.type}**: ${type.totalDays} days (${type.percentage}%)`
    ).join('\n');

    return `## Project Allocation

### By Project Size
| Size Range | Projects | Total Days | % of Capacity |
|------------|----------|------------|---------------|
${sizeTable}

### By Type
${typeList}

---

`;
  }

  generateSprintPlanningSection(data) {
    if (!data || data.length === 0) {
      return `## Sprint Planning

No sprint data available for this quarter.

---

`;
    }

    const sprintTable = data.map(sprint =>
      `| ${sprint.sprint} | ${sprint.engineers} | ${sprint.projects} | ${sprint.devDays} | ${sprint.velocity} SP |`
    ).join('\n');

    return `## Sprint Planning

### Sprint Breakdown
| Sprint | Engineers | Projects | Dev Days | Velocity |
|--------|-----------|----------|-----------|----------|
${sprintTable}

---

`;
  }

  generateEngineerAnalysisSection(data) {
    const herosList = data.heroes.map((hero, index) =>
      `${index + 1}. **${hero.engineer}**: ${hero.devDays} days allocated, ${hero.projects.length} projects, ${hero.storyPoints} story points`
    ).join('\n');

    const workloadTable = data.workloadDistribution.map(engineer =>
      `| ${engineer.engineer} | ${engineer.devDays} | ${engineer.projects.length} | ${engineer.utilization}% | ${engineer.riskLevel} |`
    ).join('\n');

    return `## Engineer Analysis

### Heroes (Top Contributors)
${herosList}

### Workload Distribution
| Engineer | Dev Days | Projects | Utilization | Risk Level |
|----------|----------|----------|-------------|------------|
${workloadTable}

---

`;
  }

  generateKeyInsightsSection(data) {
    const capacityInsights = data.capacity.map(insight => `- ${insight}`).join('\n');
    const projectInsights = data.project.map(insight => `- ${insight}`).join('\n');
    const teamInsights = data.team.map(insight => `- ${insight}`).join('\n');

    return `## Key Insights

### Capacity Insights
${capacityInsights}

### Project Insights
${projectInsights}

### Team Insights
${teamInsights}

---

`;
  }

  generateRecommendationsSection(data) {
    const capacityRecs = data.capacity.map(rec => `- [ ] ${rec}`).join('\n');
    const projectRecs = data.project.map(rec => `- [ ] ${rec}`).join('\n');
    const teamRecs = data.team.map(rec => `- [ ] ${rec}`).join('\n');

    return `## Recommendations

### Capacity Optimization
${capacityRecs || '- [ ] No capacity optimization recommendations'}

### Project Planning
${projectRecs || '- [ ] No project planning recommendations'}

### Team Management
${teamRecs || '- [ ] No team management recommendations'}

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

*Report generated by qplan tool*
*For questions or issues, please review the capacity planning data source*
`;
  }
}

module.exports = MarkdownReporter;