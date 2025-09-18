const fs = require('fs');

class TeamCapacityParser {
  constructor() {
    this.requiredColumns = [
      'Team', 'Engineer', 'Q1 Dev Days', 'Q1 Holidays', 'Q1 FTO Days'
    ];
  }

  parseSheet(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const data = this.parseCSV(filePath);
      return this.processCapacityData(data);
    } catch (error) {
      console.error('Error parsing capacity sheet:', error.message);
      return null;
    }
  }

  parseCSV(filePath) {
    const csvContent = fs.readFileSync(filePath, 'utf8');
    const lines = csvContent.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());

    return lines.slice(1)
      .filter(line => line.trim())
      .map(line => {
        const values = line.split(',').map(v => v.trim());
        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        return row;
      })
      .filter(row => row.Engineer && row.Engineer.trim()); // Filter out empty engineer rows
  }

  processCapacityData(rawData) {
    const processed = {
      engineers: [],
      teams: {},
      totalCapacity: 0,
      totalAvailable: 0,
      metadata: {
        totalRows: rawData.length,
        validRows: 0,
        errors: []
      }
    };

    rawData.forEach((row, index) => {
      try {
        if (this.validateCapacityRow(row)) {
          const engineerData = this.normalizeCapacityRow(row);
          processed.engineers.push(engineerData);
          processed.metadata.validRows++;

          // Group by teams
          if (!processed.teams[engineerData.team]) {
            processed.teams[engineerData.team] = [];
          }
          processed.teams[engineerData.team].push(engineerData);

          processed.totalCapacity += engineerData.totalCapacity;
          if (engineerData.availableCapacity && !isNaN(engineerData.availableCapacity)) {
            processed.totalAvailable += engineerData.availableCapacity;
          }
        }
      } catch (error) {
        processed.metadata.errors.push(`Row ${index + 1}: ${error.message}`);
      }
    });

    return processed;
  }

  validateCapacityRow(row) {
    if (!row.Engineer || !row.Engineer.trim()) {
      return false;
    }
    return true;
  }

  normalizeCapacityRow(row) {
    const devDays = parseFloat(row['Q1 Dev Days']) || 65;
    const holidays = parseFloat(row['Q1 Holidays']) || 0;
    const fto = parseFloat(row['Q1 FTO Days']) || 0;
    const heroPercent = this.parsePercentage(row['Hero %']);
    const ktloPercent = this.parsePercentage(row['KTLO %']);
    const totalCapacity = parseFloat(row['TOTAL Capacity']) || 0;
    const availableCapacity = this.parseAvailableCapacity(row['Available Capacity']);

    return {
      team: row.Team || 'Unknown',
      engineer: row.Engineer.trim(),
      role: row.Role || '',
      location: row.Location || '',
      devDays,
      holidays,
      fto,
      heroPercent,
      ktloPercent,
      totalCapacity,
      availableCapacity,
      netCapacity: devDays - holidays - fto,
      utilization: totalCapacity > 0 ? Math.round((totalCapacity / (devDays - holidays - fto)) * 100) : 0,
      quarter: 'Q1-2026' // Assuming FY26Q1
    };
  }

  parsePercentage(value) {
    if (!value || value === '') return 0;
    const num = parseFloat(value.toString().replace('%', ''));
    return isNaN(num) ? 0 : num;
  }

  parseAvailableCapacity(value) {
    if (!value || value === '' || value === '#REF!') return 0;
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }

  generateQuarterlyInsights(data) {
    const quarter = 'Q1-2026';

    return {
      executiveSummary: this.generateCapacitySummary(data),
      capacityAnalysis: this.analyzeTeamCapacity(data),
      teamAnalysis: this.analyzeByTeam(data),
      engineerAnalysis: this.analyzeEngineers(data),
      keyInsights: this.generateTeamInsights(data),
      recommendations: this.generateCapacityRecommendations(data),
      riskAssessment: this.assessCapacityRisks(data)
    };
  }

  generateCapacitySummary(data) {
    const totalEngineers = data.engineers.length;
    const totalDevDays = data.engineers.reduce((sum, e) => sum + e.devDays, 0);
    const totalHolidays = data.engineers.reduce((sum, e) => sum + e.holidays, 0);
    const totalFTO = data.engineers.reduce((sum, e) => sum + e.fto, 0);
    const avgUtilization = Math.round(data.engineers.reduce((sum, e) => sum + e.utilization, 0) / totalEngineers);

    return {
      totalEngineers,
      totalDevDays,
      totalHolidays,
      totalFTO,
      totalCapacity: data.totalCapacity,
      totalAvailable: data.totalAvailable,
      avgUtilization
    };
  }

  analyzeTeamCapacity(data) {
    const totalNetCapacity = data.engineers.reduce((sum, e) => sum + e.netCapacity, 0);
    const totalAllocated = data.totalCapacity;
    const buffer = data.totalAvailable;

    return {
      totalNetCapacity,
      totalAllocated,
      buffer,
      utilization: Math.round((totalAllocated / totalNetCapacity) * 100),
      holidayImpact: data.engineers.reduce((sum, e) => sum + e.holidays, 0),
      ftoImpact: data.engineers.reduce((sum, e) => sum + e.fto, 0)
    };
  }

  analyzeByTeam(data) {
    return Object.entries(data.teams).map(([team, engineers]) => ({
      team,
      engineers: engineers.length,
      totalCapacity: engineers.reduce((sum, e) => sum + e.totalCapacity, 0),
      availableCapacity: engineers.reduce((sum, e) => sum + (e.availableCapacity || 0), 0),
      avgUtilization: Math.round(engineers.reduce((sum, e) => sum + e.utilization, 0) / engineers.length),
      heroAllocation: Math.round(engineers.reduce((sum, e) => sum + e.heroPercent, 0) / engineers.length),
      ktloAllocation: Math.round(engineers.reduce((sum, e) => sum + e.ktloPercent, 0) / engineers.length)
    }));
  }

  analyzeEngineers(data) {
    const sorted = data.engineers
      .filter(e => e.totalCapacity > 0)
      .sort((a, b) => b.totalCapacity - a.totalCapacity);

    const heroes = sorted.slice(0, 3);
    const overAllocated = data.engineers.filter(e => e.availableCapacity < 0);
    const underUtilized = data.engineers.filter(e => e.utilization < 50 && e.totalCapacity > 0);

    return {
      heroes,
      overAllocated,
      underUtilized,
      workloadDistribution: sorted
    };
  }

  generateTeamInsights(data) {
    const insights = {
      capacity: [],
      team: [],
      allocation: []
    };

    const analysis = this.analyzeTeamCapacity(data);

    if (analysis.buffer > 0) {
      insights.capacity.push(`Overall positive capacity buffer of ${analysis.buffer.toFixed(1)} days`);
    } else if (analysis.buffer < 0) {
      insights.capacity.push(`Overall capacity deficit of ${Math.abs(analysis.buffer).toFixed(1)} days`);
    }

    insights.capacity.push(`Holiday impact: ${analysis.holidayImpact} days across all engineers`);
    insights.capacity.push(`FTO impact: ${analysis.ftoImpact} days across all engineers`);

    const teamAnalysis = this.analyzeByTeam(data);
    teamAnalysis.forEach(team => {
      if (team.availableCapacity > 10) {
        insights.team.push(`${team.team} has ${team.availableCapacity.toFixed(1)} days available capacity`);
      } else if (team.availableCapacity < -5) {
        insights.team.push(`${team.team} is over-allocated by ${Math.abs(team.availableCapacity).toFixed(1)} days`);
      }
    });

    const avgHero = Math.round(data.engineers.reduce((sum, e) => sum + e.heroPercent, 0) / data.engineers.length);
    const avgKTLO = Math.round(data.engineers.reduce((sum, e) => sum + e.ktloPercent, 0) / data.engineers.length);

    insights.allocation.push(`Average Hero work allocation: ${avgHero}%`);
    insights.allocation.push(`Average KTLO work allocation: ${avgKTLO}%`);

    return insights;
  }

  generateCapacityRecommendations(data) {
    const recommendations = {
      capacity: [],
      team: [],
      allocation: []
    };

    const engineerAnalysis = this.analyzeEngineers(data);

    if (engineerAnalysis.overAllocated.length > 0) {
      recommendations.capacity.push(`Redistribute work for ${engineerAnalysis.overAllocated.length} over-allocated engineers`);
    }

    if (engineerAnalysis.underUtilized.length > 0) {
      recommendations.capacity.push(`Consider additional projects for ${engineerAnalysis.underUtilized.length} under-utilized engineers`);
    }

    const teamAnalysis = this.analyzeByTeam(data);
    teamAnalysis.forEach(team => {
      if (team.availableCapacity > 15) {
        recommendations.team.push(`${team.team} can take on additional work (${team.availableCapacity.toFixed(1)} days available)`);
      }
    });

    return recommendations;
  }

  assessCapacityRisks(data) {
    const risks = {
      high: [],
      medium: [],
      mitigation: []
    };

    const engineerAnalysis = this.analyzeEngineers(data);

    engineerAnalysis.overAllocated.forEach(engineer => {
      risks.high.push(`${engineer.engineer} over-allocated by ${Math.abs(engineer.availableCapacity).toFixed(1)} days`);
    });

    const highUtilization = data.engineers.filter(e => e.utilization > 90 && e.totalCapacity > 0);
    highUtilization.forEach(engineer => {
      risks.medium.push(`${engineer.engineer} at ${engineer.utilization}% utilization`);
    });

    if (engineerAnalysis.overAllocated.length > 0) {
      risks.mitigation.push('Redistribute work from over-allocated engineers');
      risks.mitigation.push('Consider extending timelines or reducing scope');
    }

    return risks;
  }
}

module.exports = TeamCapacityParser;