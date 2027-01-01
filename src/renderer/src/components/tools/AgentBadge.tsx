import { Badge } from '../ui/Badge'
import { Icon } from '../ui/Icon'

/** Marks a tool whose last change came from an agent, not from the user. */
export const AgentBadge = () => (
  <Badge variant="primary" title="An agent made the last change">
    <Icon name="smart_toy" className="text-[13px]" />
    Agent
  </Badge>
)
