<?php
/**
 * Single template for the TuningTalks Grid child theme.
 *
 * @package TuningTalks_Grid
 */

get_header();
?>

<main class="tt-container tt-single">
	<?php while ( have_posts() ) : ?>
		<?php the_post(); ?>
		<?php $category = tuningtalks_grid_post_category( get_the_ID() ); ?>

		<div class="tt-single-grid">
			<article <?php post_class( 'tt-single-panel' ); ?>>
				<?php if ( $category ) : ?>
					<a class="tt-single-topic tt-section-label" href="<?php echo esc_url( get_category_link( $category ) ); ?>">
						<?php echo esc_html( $category->name ); ?>
					</a>
				<?php endif; ?>

				<h1 class="tt-single-title"><?php the_title(); ?></h1>

				<div class="tt-single-meta">
					<span><?php echo esc_html( get_the_date() ); ?></span>
					<span><?php echo esc_html( tuningtalks_grid_read_time( get_the_ID() ) ); ?></span>
					<span><?php the_author(); ?></span>
				</div>

				<?php if ( has_excerpt() ) : ?>
					<p class="tt-single-excerpt"><?php echo esc_html( get_the_excerpt() ); ?></p>
				<?php endif; ?>

				<?php if ( has_post_thumbnail() ) : ?>
					<div class="tt-single-thumbnail">
						<?php the_post_thumbnail( 'large' ); ?>
					</div>
				<?php endif; ?>

				<div class="tt-single-content">
					<?php the_content(); ?>
				</div>
			</article>

			<aside class="tt-sidebar-stack">
				<section class="tt-sidebar-card">
					<span class="tt-section-label"><?php esc_html_e( 'Story details', 'tuningtalks-grid' ); ?></span>
					<div class="tt-meta-list">
						<div>
							<strong><?php esc_html_e( 'Published', 'tuningtalks-grid' ); ?></strong>
							<span><?php echo esc_html( get_the_date() ); ?></span>
						</div>
						<div>
							<strong><?php esc_html_e( 'Reading time', 'tuningtalks-grid' ); ?></strong>
							<span><?php echo esc_html( tuningtalks_grid_read_time( get_the_ID() ) ); ?></span>
						</div>
						<div>
							<strong><?php esc_html_e( 'Category', 'tuningtalks-grid' ); ?></strong>
							<span><?php echo esc_html( $category ? $category->name : __( 'Latest', 'tuningtalks-grid' ) ); ?></span>
						</div>
					</div>
				</section>

				<?php
				$related_args = array(
					'post_type'      => 'post',
					'posts_per_page' => 3,
					'post__not_in'   => array( get_the_ID() ),
				);

				if ( $category ) {
					$related_args['category__in'] = array( $category->term_id );
				}

				$related_posts = get_posts( $related_args );
				?>

				<?php if ( ! empty( $related_posts ) ) : ?>
					<section class="tt-sidebar-card">
						<span class="tt-section-label"><?php esc_html_e( 'Related', 'tuningtalks-grid' ); ?></span>
						<div class="tt-sidebar-list">
							<?php foreach ( $related_posts as $related_post ) : ?>
								<a href="<?php echo esc_url( get_permalink( $related_post ) ); ?>">
									<?php echo esc_html( get_the_title( $related_post ) ); ?>
									<span><?php echo esc_html( get_the_date( '', $related_post ) ); ?></span>
								</a>
							<?php endforeach; ?>
						</div>
					</section>
				<?php endif; ?>
			</aside>
		</div>
	<?php endwhile; ?>
</main>

<?php
get_footer();
