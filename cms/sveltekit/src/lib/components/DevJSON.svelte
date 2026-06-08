<script lang="ts">
	import { dev } from '$app/environment';

	const { children } = $props();
</script>

{#if dev}
	<pre>
		{@render children()}
	</pre>
{/if}
