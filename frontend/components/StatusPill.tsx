import { STATUS_LABEL, type PostStatus } from '../../shared/types'

export default function StatusPill({ status }: { status: PostStatus }) {
  return <span className={`pill s-${status}`}>{STATUS_LABEL[status]}</span>
}
