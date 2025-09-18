const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

class CapacityPlanningParser {
  constructor() {
    this.requiredColumns = [
      'Engineer', 'Project', 'ProjectSize', 'DevDays',
      'Sprint', 'Type', 'Status', 'StartDate', 'EndDate'
    ];
  }

  parseSheet(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const ext = path.extname(filePath).toLowerCase();
      let data;

      if (ext === '.xlsx' || ext === '.xls') {
        data = this.parseExcel(filePath);
      } else if (ext === '.csv') {
        data = this.parseCSV(filePath);
      } else {
        throw new Error(`Unsupported file format: ${ext}`);
      }

      return this.processData(data);
    } catch (error) {
      console.error('Error parsing sheet:', error.message);
      return null;
    }
  }

  parseExcel(filePath) {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json(worksheet);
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
      });
  }

  processData(rawData) {
    const processed = {
      projects: [],
      engineers: new Set(),
      quarters: {},
      sprints: {},
      metadata: {
        totalRows: rawData.length,
        validRows: 0,
        errors: []
      }
    };

    rawData.forEach((row, index) => {
      try {
        if (this.validateRow(row)) {
          const projectData = this.normalizeRow(row);
          processed.projects.push(projectData);
          processed.engineers.add(projectData.engineer);
          processed.metadata.validRows++;

          // Group by quarters
          if (!processed.quarters[projectData.quarter]) {
            processed.quarters[projectData.quarter] = [];
          }
          processed.quarters[projectData.quarter].push(projectData);

          // Group by sprints
          if (!processed.sprints[projectData.sprint]) {
            processed.sprints[projectData.sprint] = [];
          }
          processed.sprints[projectData.sprint].push(projectData);
        }
      } catch (error) {
        processed.metadata.errors.push(`Row ${index + 1}: ${error.message}`);
      }
    });

    return processed;
  }

  validateRow(row) {
    const missing = this.requiredColumns.filter(col => !row[col]);
    if (missing.length > 0) {
      throw new Error(`Missing required columns: ${missing.join(', ')}`);
    }
    return true;
  }

  normalizeRow(row) {
    return {
      engineer: row.Engineer.trim(),
      project: row.Project.trim(),
      projectSize: parseInt(row.ProjectSize) || 0,
      devDays: parseFloat(row.DevDays) || 0,
      sprint: row.Sprint.trim(),
      type: row.Type.trim(),
      status: row.Status.trim(),
      startDate: new Date(row.StartDate),
      endDate: new Date(row.EndDate),
      holidays: parseInt(row.Holidays) || 0,
      pto: parseInt(row.PTO) || 0,
      priority: row.Priority || 'Medium',
      dependencies: row.Dependencies || '',
      riskLevel: row.RiskLevel || 'Low',
      skills: row.Skills || '',
      quarter: this.getQuarterFromDate(new Date(row.StartDate))
    };
  }

  getQuarterFromDate(date) {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    if (month <= 3) return `Q1-${year}`;
    if (month <= 6) return `Q2-${year}`;
    if (month <= 9) return `Q3-${year}`;
    return `Q4-${year}`;
  }
}

module.exports = CapacityPlanningParser;