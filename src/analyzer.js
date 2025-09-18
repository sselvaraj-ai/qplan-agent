class CapacityAnalyzer {
  constructor() {
    this.projectSizeCategories = {
      'Small': { min: 1, max: 8 },
      'Medium': { min: 9, max: 21 },
      'Large': { min: 22, max: Infinity }
    };

    this.typeMapping = {
      'FTO': ['feature', 'new', 'enhancement', 'development'],
      'KTLO': ['maintenance', 'support', 'operations', 'bug', 'hotfix'],
      'Technical Debt': ['refactor', 'technical debt', 'architecture', 'cleanup']
    };
  }

  analyzeQuarter(data, targetQuarter) {
    if (!data || !data.quarters[targetQuarter]) {
      return {
        error: `No data found for quarter ${targetQuarter}`,
        availableQuarters: Object.keys(data.quarters)
      };
    }

    const quarterData = data.quarters[targetQuarter];
    const sprintData = this.getSprintDataForQuarter(data.sprints, targetQuarter);

    return {
      executiveSummary: this.generateExecutiveSummary(quarterData),
      capacityAnalysis: this.analyzeCapacity(quarterData),
      projectAllocation: this.analyzeProjectAllocation(quarterData),
      sprintPlanning: this.analyzeSprintPlanning(sprintData),
      engineerAnalysis: this.analyzeEngineers(quarterData),
      keyInsights: this.generateKeyInsights(quarterData),
      recommendations: this.generateRecommendations(quarterData),
      riskAssessment: this.assessRisks(quarterData)
    };
  }

  generateExecutiveSummary(quarterData) {
    const totalProjects = quarterData.length;
    const totalDevDays = quarterData.reduce((sum, p) => sum + p.devDays, 0);
    const totalStoryPoints = quarterData.reduce((sum, p) => sum + p.projectSize, 0);
    const completedProjects = quarterData.filter(p => p.status === 'Completed').length;

    return {
      totalProjects,
      totalDevDays,
      totalStoryPoints,
      completedProjects,
      completionRate: Math.round((completedProjects / totalProjects) * 100)
    };
  }

  analyzeCapacity(quarterData) {
    const totalDevDays = quarterData.reduce((sum, p) => sum + p.devDays, 0);
    const totalHolidays = quarterData.reduce((sum, p) => sum + p.holidays, 0);
    const totalPTO = quarterData.reduce((sum, p) => sum + p.pto, 0);

    const netAvailable = totalDevDays - totalHolidays - totalPTO;
    const allocated = quarterData.reduce((sum, p) => sum + p.devDays, 0);
    const buffer = netAvailable - allocated;

    return {
      totalDevDays,
      holidayImpact: totalHolidays,
      ptoImpact: totalPTO,
      netAvailable,
      allocated,
      buffer,
      utilization: Math.round((allocated / netAvailable) * 100),
      holidayPercentage: Math.round((totalHolidays / totalDevDays) * 100),
      ptoPercentage: Math.round((totalPTO / totalDevDays) * 100)
    };
  }

  analyzeProjectAllocation(quarterData) {
    const sizeBreakdown = this.categorizeBySize(quarterData);
    const typeBreakdown = this.categorizeByType(quarterData);

    return {
      bySize: sizeBreakdown,
      byType: typeBreakdown
    };
  }

  categorizeBySize(quarterData) {
    const categories = {
      'Small (1-8)': [],
      'Medium (9-21)': [],
      'Large (22+)': []
    };

    quarterData.forEach(project => {
      const size = project.projectSize;
      if (size >= 1 && size <= 8) {
        categories['Small (1-8)'].push(project);
      } else if (size >= 9 && size <= 21) {
        categories['Medium (9-21)'].push(project);
      } else if (size >= 22) {
        categories['Large (22+)'].push(project);
      }
    });

    const totalDays = quarterData.reduce((sum, p) => sum + p.devDays, 0);

    return Object.entries(categories).map(([size, projects]) => ({
      size,
      projects: projects.length,
      totalDays: projects.reduce((sum, p) => sum + p.devDays, 0),
      percentage: Math.round((projects.reduce((sum, p) => sum + p.devDays, 0) / totalDays) * 100)
    }));
  }

  categorizeByType(quarterData) {
    const typeMap = {
      'FTO': [],
      'KTLO': [],
      'Technical Debt': []
    };

    quarterData.forEach(project => {
      const type = this.classifyProjectType(project.type);
      if (typeMap[type]) {
        typeMap[type].push(project);
      }
    });

    const totalDays = quarterData.reduce((sum, p) => sum + p.devDays, 0);

    return Object.entries(typeMap).map(([type, projects]) => ({
      type,
      projects: projects.length,
      totalDays: projects.reduce((sum, p) => sum + p.devDays, 0),
      percentage: Math.round((projects.reduce((sum, p) => sum + p.devDays, 0) / totalDays) * 100)
    }));
  }

  classifyProjectType(projectType) {
    const lowerType = projectType.toLowerCase();

    for (const [category, keywords] of Object.entries(this.typeMapping)) {
      if (keywords.some(keyword => lowerType.includes(keyword))) {
        return category;
      }
    }

    return 'KTLO'; // Default fallback
  }

  analyzeSprintPlanning(sprintData) {
    return Object.entries(sprintData).map(([sprint, projects]) => {
      const engineers = new Set(projects.map(p => p.engineer)).size;
      const totalDays = projects.reduce((sum, p) => sum + p.devDays, 0);
      const velocity = projects.reduce((sum, p) => sum + p.projectSize, 0);

      return {
        sprint,
        engineers,
        projects: projects.length,
        devDays: totalDays,
        velocity
      };
    });
  }

  analyzeEngineers(quarterData) {
    const engineerMap = {};

    quarterData.forEach(project => {
      if (!engineerMap[project.engineer]) {
        engineerMap[project.engineer] = {
          engineer: project.engineer,
          devDays: 0,
          projects: [],
          storyPoints: 0,
          utilization: 0
        };
      }

      engineerMap[project.engineer].devDays += project.devDays;
      engineerMap[project.engineer].projects.push(project.project);
      engineerMap[project.engineer].storyPoints += project.projectSize;
    });

    // Calculate utilization (assuming 65 working days per quarter)
    const workingDaysPerQuarter = 65;
    Object.values(engineerMap).forEach(engineer => {
      engineer.utilization = Math.round((engineer.devDays / workingDaysPerQuarter) * 100);
      engineer.riskLevel = this.calculateRiskLevel(engineer.utilization);
    });

    // Sort by contribution
    const heroes = Object.values(engineerMap)
      .sort((a, b) => b.storyPoints - a.storyPoints)
      .slice(0, 3);

    return {
      heroes,
      workloadDistribution: Object.values(engineerMap)
        .sort((a, b) => b.utilization - a.utilization)
    };
  }

  calculateRiskLevel(utilization) {
    if (utilization > 90) return 'High';
    if (utilization > 80) return 'Medium';
    return 'Low';
  }

  generateKeyInsights(quarterData) {
    const insights = {
      capacity: [],
      project: [],
      team: []
    };

    const capacityAnalysis = this.analyzeCapacity(quarterData);
    const engineerAnalysis = this.analyzeEngineers(quarterData);

    // Capacity insights
    if (capacityAnalysis.buffer > 0) {
      insights.capacity.push(`Quarter shows healthy ${Math.round((capacityAnalysis.buffer / capacityAnalysis.netAvailable) * 100)}% capacity buffer`);
    } else {
      insights.capacity.push(`Quarter is over-allocated by ${Math.abs(capacityAnalysis.buffer)} days`);
    }

    insights.capacity.push(`Holiday impact well-planned with ${capacityAnalysis.holidayPercentage}% reduction`);
    insights.capacity.push(`PTO distribution shows ${capacityAnalysis.ptoPercentage}% time off allocation`);

    // Project insights
    const typeBreakdown = this.categorizeByType(quarterData);
    typeBreakdown.forEach(type => {
      if (type.percentage > 0) {
        insights.project.push(`${type.type} work allocated at ${type.percentage}% of capacity`);
      }
    });

    // Team insights
    const highRiskEngineers = engineerAnalysis.workloadDistribution.filter(e => e.riskLevel === 'High');
    if (highRiskEngineers.length === 0) {
      insights.team.push('No engineer over 90% utilization - healthy workload distribution');
    } else {
      insights.team.push(`${highRiskEngineers.length} engineer(s) at high utilization risk`);
    }

    const avgVelocity = quarterData.reduce((sum, p) => sum + p.projectSize, 0) / quarterData.length;
    insights.team.push(`Average project velocity: ${Math.round(avgVelocity)} story points`);

    return insights;
  }

  generateRecommendations(quarterData) {
    const recommendations = {
      capacity: [],
      project: [],
      team: []
    };

    const capacityAnalysis = this.analyzeCapacity(quarterData);
    const engineerAnalysis = this.analyzeEngineers(quarterData);

    // Capacity recommendations
    if (capacityAnalysis.buffer < 0) {
      recommendations.capacity.push('Consider reducing scope or extending timeline due to over-allocation');
    }

    if (capacityAnalysis.utilization > 95) {
      recommendations.capacity.push('Add buffer days to account for unexpected work');
    }

    // Project recommendations
    const typeBreakdown = this.categorizeByType(quarterData);
    const techDebtPercentage = typeBreakdown.find(t => t.type === 'Technical Debt')?.percentage || 0;

    if (techDebtPercentage < 15) {
      recommendations.project.push('Consider allocating more time to technical debt (target: 15-20%)');
    }

    // Team recommendations
    const highRiskEngineers = engineerAnalysis.workloadDistribution.filter(e => e.riskLevel === 'High');
    highRiskEngineers.forEach(engineer => {
      recommendations.team.push(`Monitor ${engineer.engineer}'s workload (${engineer.utilization}% utilization)`);
    });

    return recommendations;
  }

  assessRisks(quarterData) {
    const risks = {
      high: [],
      medium: [],
      mitigation: []
    };

    const engineerAnalysis = this.analyzeEngineers(quarterData);

    // High risk items
    const highUtilization = engineerAnalysis.workloadDistribution.filter(e => e.utilization > 90);
    highUtilization.forEach(engineer => {
      risks.high.push(`${engineer.engineer} over-allocation: ${engineer.utilization}% utilization may impact quality`);
    });

    // Dependency risks
    const dependencyProjects = quarterData.filter(p => p.dependencies && p.dependencies.trim());
    if (dependencyProjects.length > 0) {
      risks.high.push(`${dependencyProjects.length} projects have external dependencies`);
    }

    // Medium risk items
    const mediumUtilization = engineerAnalysis.workloadDistribution.filter(e => e.utilization > 80 && e.utilization <= 90);
    mediumUtilization.forEach(engineer => {
      risks.medium.push(`${engineer.engineer} approaching capacity limits: ${engineer.utilization}% utilization`);
    });

    // Mitigation strategies
    if (highUtilization.length > 0) {
      risks.mitigation.push('Consider redistributing work or adding contractor support');
    }

    if (dependencyProjects.length > 0) {
      risks.mitigation.push('Add buffer time for projects with external dependencies');
    }

    return risks;
  }

  getSprintDataForQuarter(allSprints, targetQuarter) {
    const quarterSprints = {};

    Object.entries(allSprints).forEach(([sprint, projects]) => {
      const quarterProjects = projects.filter(p => p.quarter === targetQuarter);
      if (quarterProjects.length > 0) {
        quarterSprints[sprint] = quarterProjects;
      }
    });

    return quarterSprints;
  }
}

module.exports = CapacityAnalyzer;