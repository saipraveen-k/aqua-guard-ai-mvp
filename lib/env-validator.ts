// Validates required Azure environment variables at startup

const REQUIRED_VARS = [
  "AZURE_SUBSCRIPTION_ID",
  "AZURE_RESOURCE_GROUP",
  "AZURE_WORKSPACE_NAME",
  "AZURE_COMPUTER_VISION_ENDPOINT",
  "AZURE_COMPUTER_VISION_KEY",
  "AZURE_MAPS_SUBSCRIPTION_KEY",
  "AZURE_OPENAI_ENDPOINT",
  "AZURE_OPENAI_KEY",
  "AZURE_OPENAI_DEPLOYMENT_NAME",
]

export function validateEnvironment(): { valid: boolean; missing: string[] } {
  const missing = REQUIRED_VARS.filter((variable) => !process.env[variable])

  if (missing.length > 0) {
    console.warn("[v0] Missing Azure environment variables:", missing.join(", "))
  }

  return {
    valid: missing.length === 0,
    missing,
  }
}

export function getEnvironmentStatus(): {
  allConfigured: boolean
  variables: Record<string, boolean>
} {
  const variables: Record<string, boolean> = {}

  REQUIRED_VARS.forEach((variable) => {
    variables[variable] = !!process.env[variable]
  })

  return {
    allConfigured: Object.values(variables).every((v) => v),
    variables,
  }
}
