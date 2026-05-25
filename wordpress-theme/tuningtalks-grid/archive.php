<?php
/**
 * Archive template for the TuningTalks Grid child theme.
 *
 * @package TuningTalks_Grid
 */

get_header();
?>

<main class="tt-container tt-archive-head">
	<section class="tt-section">
		<div class="tt-section-heading">
			<div>
				<div class="tt-section-label"><?php esc_html_e( 'Archive', 'tuningtalks-grid' ); ?></div>
				<?php the_archive_title( '<h1 class="tt-section-title">', '</h1>' ); ?>
			</div>
			<div class="tt-section-summary">
				<?php the_archive_description( '<div>', '</div>' ); ?>
			</div>
		</div>

		<?php if ( have_posts() ) : ?>
			<div class="tt-post-grid">
				<?php while ( have_posts() ) : ?>
					<?php the_post(); ?>
					<?php tuningtalks_grid_post_card( get_the_ID() ); ?>
				<?php endwhile; ?>
			</div>

			<div class="tt-pagination">
				<?php
				the_posts_pagination(
					array(
						'prev_text'          => __( 'Previous page', 'tuningtalks-grid' ),
						'next_text'          => __( 'Next page', 'tuningtalks-grid' ),
						'before_page_number' => '<span class="screen-reader-text">' . esc_html__( 'Page', 'tuningtalks-grid' ) . ' </span>',
					)
				);
				?>
			</div>
		<?php else : ?>
			<section class="tt-empty">
				<h2 class="tt-section-title"><?php esc_html_e( 'Nothing here yet.', 'tuningtalks-grid' ); ?></h2>
				<p class="tt-section-summary"><?php esc_html_e( 'Once this archive has posts, they will appear in the same scan-friendly grid used on the homepage.', 'tuningtalks-grid' ); ?></p>
			</section>
		<?php endif; ?>
	</section>
</main>

<?php
get_footer();
