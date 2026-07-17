/**
 * A single board cell. Shows its point value until the clue is used, then
 * renders blank/greyed. When Double Points is on, the shown value is 2× (and the
 * cell picks up the celebratory theme). Only interactive on the host board.
 */
export default function ClueCell({ value, used, doublePoints, interactive, onClick }) {
  const isButton = interactive && !used
  const Tag = isButton ? 'button' : 'div'
  const shownValue = value * (doublePoints ? 2 : 1)
  const label = used ? '' : shownValue

  const classes = ['clue-cell']
  if (used) classes.push('used')
  if (doublePoints && !used) classes.push('doubled')
  if (isButton) classes.push('interactive')

  return (
    <Tag
      type={isButton ? 'button' : undefined}
      className={classes.join(' ')}
      onClick={isButton ? onClick : undefined}
      aria-label={used ? 'Used clue' : `Open clue worth ${shownValue}`}
      aria-hidden={used ? 'true' : undefined}
    >
      <span className="clue-cell-value">{label}</span>
    </Tag>
  )
}
