<script lang="ts">
	let { ...props } = $props();

	$inspect('props', props);
</script>

{@html props.data.embed}
