// Critical Path Manager - Focus on 1 essential workflow
class CriticalPathManager {
  constructor() {
    // Define the ONE critical path that must work
    this.criticalPath = {
      id: "email-to-confirmation",
      name: "Email → Waitlist → Confirmation",
      steps: [
        {
          id: "connect-email",
          name: "Connect Email",
          status: "pending",
          priority: "critical",
          required: true,
        },
        {
          id: "submit-waitlist",
          name: "Submit Waitlist",
          status: "pending",
          priority: "critical",
          required: true,
        },
        {
          id: "receive-confirmation",
          name: "Receive Confirmation",
          status: "pending",
          priority: "critical",
          required: true,
        },
      ],
      status: "active",
      createdAt: new Date(),
      lastUpdated: new Date(),
    }

    // Non-critical features that can degrade gracefully
    this.nonCriticalFeatures = [
      "advanced-analytics",
      "workflow-optimization",
      "integration-suggestions",
      "performance-metrics",
      "custom-workflows",
    ]

    this.init()
  }

  init() {
    console.log("Critical Path Manager initializing...")
    this.setupCriticalPathMonitoring()
    this.setupGracefulDegradation()
    this.renderCriticalPathStatus()
    console.log("Critical Path Manager initialized successfully")
  }

  // Monitor critical path health
  setupCriticalPathMonitoring() {
    // Check critical path every 30 seconds
    setInterval(() => {
      this.checkCriticalPathHealth()
    }, 30000)

    // Initial check
    this.checkCriticalPathHealth()
  }

  // Check if critical path is working
  checkCriticalPathHealth() {
    const criticalSteps = this.criticalPath.steps.filter(
      (step) => step.required
    )
    const workingSteps = criticalSteps.filter(
      (step) => step.status === "completed"
    )

    if (workingSteps.length === criticalSteps.length) {
      this.criticalPath.status = "healthy"
      this.showCriticalPathStatus(
        "success",
        "Critical path is working perfectly!"
      )
    } else if (workingSteps.length > 0) {
      this.criticalPath.status = "degraded"
      this.showCriticalPathStatus(
        "warning",
        `${workingSteps.length}/${criticalSteps.length} critical steps working`
      )
    } else {
      this.criticalPath.status = "broken"
      this.showCriticalPathStatus("error", "Critical path is broken!")
    }

    this.criticalPath.lastUpdated = new Date()
    this.renderCriticalPathStatus()
  }

  // Setup graceful degradation for non-critical features
  setupGracefulDegradation() {
    this.nonCriticalFeatures.forEach((feature) => {
      this.degradeFeatureGracefully(feature)
    })
  }

  // Gracefully degrade non-critical features
  degradeFeatureGracefully(featureName) {
    const featureElement = document.querySelector(
      `[data-feature="${featureName}"]`
    )
    if (featureElement) {
      // Add degradation indicator
      featureElement.classList.add("feature-degraded")

      // Show fallback content
      this.showFallbackContent(featureElement, featureName)
    }
  }

  // Show fallback content for degraded features
  showFallbackContent(element, featureName) {
    const fallbackContent = this.getFallbackContent(featureName)
    if (fallbackContent) {
      element.innerHTML = fallbackContent
    }
  }

  // Get appropriate fallback content
  getFallbackContent(featureName) {
    const fallbacks = {
      "advanced-analytics": `
        <div class="fallback-content">
          <div class="fallback-icon">📊</div>
          <h3>Analytics Temporarily Unavailable</h3>
          <p>Focusing on critical path optimization. Basic metrics still available.</p>
          <button onclick="criticalPathManager.retryFeature('${featureName}')" class="retry-btn">
            Retry Feature
          </button>
        </div>
      `,
      "workflow-optimization": `
        <div class="fallback-content">
          <div class="fallback-icon">⚡</div>
          <h3>Optimization Paused</h3>
          <p>Ensuring core workflow stability first. Will resume when critical path is stable.</p>
        </div>
      `,
      "integration-suggestions": `
        <div class="fallback-content">
          <div class="fallback-icon">🔗</div>
          <h3>Suggestions Limited</h3>
          <p>Focusing on essential integrations. Basic recommendations available.</p>
        </div>
      `,
    }

    return (
      fallbacks[featureName] ||
      `
      <div class="fallback-content">
        <div class="fallback-icon">⚠️</div>
        <h3>Feature Temporarily Unavailable</h3>
        <p>This feature has been temporarily disabled to ensure critical path stability.</p>
      </div>
    `
    )
  }

  // Retry degraded feature
  retryFeature(featureName) {
    console.log(`Retrying feature: ${featureName}`)

    // Simulate feature recovery
    setTimeout(() => {
      const featureElement = document.querySelector(
        `[data-feature="${featureName}"]`
      )
      if (featureElement) {
        featureElement.classList.remove("feature-degraded")
        // Restore original content or reload feature
        this.restoreFeature(featureName)
      }
    }, 2000)
  }

  // Restore feature functionality
  restoreFeature(featureName) {
    // In a real implementation, this would reinitialize the feature
    console.log(`Feature restored: ${featureName}`)

    // Show success message
    this.showCriticalPathStatus("success", `${featureName} has been restored`)
  }

  // Mark critical path step as completed
  completeStep(stepId) {
    const step = this.criticalPath.steps.find((s) => s.id === stepId)
    if (step) {
      step.status = "completed"
      step.completedAt = new Date()
      this.checkCriticalPathHealth()
    }
  }

  // Mark critical path step as failed
  failStep(stepId, error) {
    const step = this.criticalPath.steps.find((s) => s.id === stepId)
    if (step) {
      step.status = "failed"
      step.error = error
      step.failedAt = new Date()
      this.checkCriticalPathHealth()
    }
  }

  // Show critical path status
  showCriticalPathStatus(type, message) {
    // Use existing toast system if available
    if (window.toast) {
      window.toast.show({
        title: "Critical Path Status",
        description: message,
        variant: type,
      })
    } else {
      // Fallback notification
      this.showFallbackNotification(type, message)
    }
  }

  // Fallback notification system
  showFallbackNotification(type, message) {
    const notification = document.createElement("div")
    notification.className = `critical-path-notification ${type}`
    notification.innerHTML = `
      <div class="notification-content">
        <strong>Critical Path:</strong> ${message}
        <button onclick="this.parentElement.parentElement.remove()" class="close-notification">×</button>
      </div>
    `

    document.body.appendChild(notification)

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove()
      }
    }, 5000)
  }

  // Render critical path status in UI
  renderCriticalPathStatus() {
    console.log("Attempting to render critical path status...")
    const statusContainer = document.getElementById("criticalPathStatus")
    console.log("Status container found:", statusContainer)

    if (!statusContainer) {
      console.warn(
        "Critical path status container not found. Retrying in 1 second..."
      )
      setTimeout(() => this.renderCriticalPathStatus(), 1000)
      return
    }

    console.log("Rendering critical path status to container...")

    const status = this.criticalPath.status
    const workingSteps = this.criticalPath.steps.filter(
      (step) => step.status === "completed"
    ).length
    const totalSteps = this.criticalPath.steps.length

    statusContainer.innerHTML = `
      <div class="critical-path-header">
        <h3>🎯 Critical Path Focus</h3>
        <div class="critical-path-status ${status}">
          <span class="status-indicator"></span>
          ${status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </div>
      
      <div class="critical-path-progress">
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${
            (workingSteps / totalSteps) * 100
          }%"></div>
        </div>
        <span class="progress-text">${workingSteps}/${totalSteps} steps complete</span>
      </div>
      
      <div class="critical-path-steps">
        ${this.criticalPath.steps
          .map(
            (step) => `
          <div class="step-item ${step.status}">
            <div class="step-icon">
              ${this.getStepIcon(step.status)}
            </div>
            <div class="step-content">
              <div class="step-name">${step.name}</div>
              <div class="step-status">${step.status}</div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
      
      <div class="critical-path-actions">
        <button onclick="criticalPathManager.testCriticalPath()" class="test-path-btn">
          Test Critical Path
        </button>
        <button onclick="criticalPathManager.resetCriticalPath()" class="reset-path-btn">
          Reset Path
        </button>
      </div>
    `
  }

  // Get appropriate icon for step status
  getStepIcon(status) {
    const icons = {
      pending: "⏳",
      completed: "✅",
      failed: "❌",
      "in-progress": "🔄",
    }
    return icons[status] || "⏳"
  }

  // Test the critical path
  testCriticalPath() {
    this.showCriticalPathStatus("info", "Testing critical path...")

    // Simulate testing each step
    this.criticalPath.steps.forEach((step, index) => {
      setTimeout(() => {
        if (Math.random() > 0.3) {
          // 70% success rate for demo
          this.completeStep(step.id)
        } else {
          this.failStep(step.id, "Test failed")
        }
      }, (index + 1) * 1000)
    })
  }

  // Reset critical path
  resetCriticalPath() {
    this.criticalPath.steps.forEach((step) => {
      step.status = "pending"
      delete step.completedAt
      delete step.failedAt
      delete step.error
    })

    this.criticalPath.status = "active"
    this.checkCriticalPathHealth()
    this.showCriticalPathStatus("info", "Critical path has been reset")
  }

  // Get critical path summary
  getCriticalPathSummary() {
    return {
      status: this.criticalPath.status,
      workingSteps: this.criticalPath.steps.filter(
        (step) => step.status === "completed"
      ).length,
      totalSteps: this.criticalPath.steps.length,
      lastUpdated: this.criticalPath.lastUpdated,
      isHealthy: this.criticalPath.status === "healthy",
    }
  }
}

// Initialize critical path manager when DOM is ready
function initializeCriticalPathManager() {
  console.log("Attempting to initialize Critical Path Manager...")

  // Wait for DOM to be fully loaded
  if (document.readyState === "loading") {
    console.log("DOM still loading, waiting for DOMContentLoaded...")
    document.addEventListener("DOMContentLoaded", () => {
      console.log("DOMContentLoaded fired, initializing...")
      setTimeout(() => {
        window.criticalPathManager = new CriticalPathManager()
      }, 100)
    })
  } else {
    console.log("DOM already loaded, initializing immediately...")
    setTimeout(() => {
      window.criticalPathManager = new CriticalPathManager()
    }, 100)
  }
}

// Start initialization
initializeCriticalPathManager()

// Also try to initialize when window loads (fallback)
window.addEventListener("load", () => {
  if (!window.criticalPathManager) {
    console.log(
      "Window load event fired, initializing Critical Path Manager..."
    )
    window.criticalPathManager = new CriticalPathManager()
  }
})
