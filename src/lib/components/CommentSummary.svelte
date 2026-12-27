<script lang="ts">
import { formatDateTime } from '#lib/domain/format.js'
import type { ActivityComment } from '#lib/domain/types.js'
import Avatar from '#lib/ui/Avatar.svelte'

let { comment }: { comment: ActivityComment } = $props()
</script>

<a
	href="/dashboard/projects/{comment.projectId}"
	class="flex items-start gap-3 px-6 py-4 transition-colors hover:bg-raised"
>
	<Avatar name={comment.authorName} size={7} />
	<div class="min-w-0 flex-1">
		<p class="text-xs text-muted">
			<span class="font-medium text-ink">{comment.authorName}</span>
			on <span class="font-medium text-ink">{comment.projectName}</span>
		</p>
		<p class="mt-1 truncate text-[13px] text-body">{comment.body}</p>
		<p class="mt-1 text-[11px] text-faint">
			{formatDateTime(comment.createdAt)}
		</p>
	</div>
</a>
