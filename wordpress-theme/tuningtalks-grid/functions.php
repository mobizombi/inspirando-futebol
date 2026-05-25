<?php
/**
 * TuningTalks Grid child theme functions.
 *
 * @package TuningTalks_Grid
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function tuningtalks_grid_enqueue_assets() {
	wp_enqueue_style(
		'tuningtalks-grid-fonts',
		'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Sans:wght@400;500;600;700&family=Sora:wght@500;600;700;800&display=swap',
		array(),
		null
	);

	wp_enqueue_style(
		'parent-style',
		get_template_directory_uri() . '/style.css',
		array(),
		wp_get_theme( get_template() )->get( 'Version' )
	);

	wp_enqueue_style(
		'tuningtalks-grid-style',
		get_stylesheet_uri(),
		array( 'parent-style', 'tuningtalks-grid-fonts' ),
		wp_get_theme()->get( 'Version' )
	);

	wp_enqueue_script(
		'tuningtalks-grid-script',
		get_stylesheet_directory_uri() . '/assets/theme.js',
		array(),
		wp_get_theme()->get( 'Version' ),
		true
	);
}
add_action( 'wp_enqueue_scripts', 'tuningtalks_grid_enqueue_assets', 20 );

function tuningtalks_grid_dequeue_parent_fonts() {
	wp_dequeue_style( 'twentysixteen-fonts' );
	wp_deregister_style( 'twentysixteen-fonts' );
}
add_action( 'wp_enqueue_scripts', 'tuningtalks_grid_dequeue_parent_fonts', 30 );

function tuningtalks_grid_body_classes( $classes ) {
	$classes[] = 'tuningtalks-grid-theme';

	if ( is_home() || is_archive() ) {
		$classes[] = 'tuningtalks-archive-view';
	}

	if ( is_single() ) {
		$classes[] = 'tuningtalks-single-view';
	}

	return $classes;
}
add_filter( 'body_class', 'tuningtalks_grid_body_classes' );

function tuningtalks_grid_excerpt( $post_id, $length = 22 ) {
	$excerpt = get_the_excerpt( $post_id );

	if ( ! $excerpt ) {
		$excerpt = wp_strip_all_tags( get_post_field( 'post_content', $post_id ) );
	}

	return wp_trim_words( $excerpt, $length, '...' );
}

function tuningtalks_grid_read_time( $post_id ) {
	$content      = wp_strip_all_tags( get_post_field( 'post_content', $post_id ) );
	$word_count   = max( 1, str_word_count( $content ) );
	$minutes_read = max( 1, (int) ceil( $word_count / 220 ) );

	return sprintf(
		/* translators: %d: number of minutes. */
		_n( '%d min read', '%d min read', $minutes_read, 'tuningtalks-grid' ),
		$minutes_read
	);
}

function tuningtalks_grid_post_category( $post_id ) {
	$categories = get_the_category( $post_id );

	if ( ! empty( $categories ) ) {
		return $categories[0];
	}

	return null;
}

function tuningtalks_grid_post_card( $post_id, $featured = false ) {
	$post = get_post( $post_id );

	if ( ! $post instanceof WP_Post ) {
		return;
	}

	$category       = tuningtalks_grid_post_category( $post_id );
	$category_name  = $category ? $category->name : __( 'Latest', 'tuningtalks-grid' );
	$category_link  = $category ? get_category_link( $category ) : '';
	$thumbnail_html = get_the_post_thumbnail(
		$post_id,
		$featured ? 'large' : 'medium_large',
		array(
			'class'   => 'tt-card-image',
			'loading' => $featured ? 'eager' : 'lazy',
			'alt'     => the_title_attribute(
				array(
					'echo' => false,
					'post' => $post_id,
				)
			),
		)
	);
	?>
	<article <?php post_class( $featured ? 'tt-feature-card' : 'tt-post-card', $post_id ); ?>>
		<a class="tt-card-media-link" href="<?php echo esc_url( get_permalink( $post_id ) ); ?>">
			<?php if ( $thumbnail_html ) : ?>
				<?php echo $thumbnail_html; ?>
			<?php else : ?>
				<span class="tt-card-image tt-card-image-fallback" aria-hidden="true"></span>
			<?php endif; ?>
		</a>

		<div class="tt-card-copy">
			<div class="tt-card-meta">
				<?php if ( $category_link ) : ?>
					<a class="tt-card-topic" href="<?php echo esc_url( $category_link ); ?>"><?php echo esc_html( $category_name ); ?></a>
				<?php else : ?>
					<span class="tt-card-topic"><?php echo esc_html( $category_name ); ?></span>
				<?php endif; ?>
				<span><?php echo esc_html( tuningtalks_grid_read_time( $post_id ) ); ?></span>
			</div>

			<h2 class="tt-card-title">
				<a href="<?php echo esc_url( get_permalink( $post_id ) ); ?>"><?php echo esc_html( get_the_title( $post_id ) ); ?></a>
			</h2>

			<p class="tt-card-excerpt"><?php echo esc_html( tuningtalks_grid_excerpt( $post_id, $featured ? 30 : 20 ) ); ?></p>

			<div class="tt-card-footer">
				<span><?php echo esc_html( get_the_date( '', $post_id ) ); ?></span>
				<a class="tt-card-link" href="<?php echo esc_url( get_permalink( $post_id ) ); ?>">
					<?php esc_html_e( 'Read story', 'tuningtalks-grid' ); ?>
				</a>
			</div>
		</div>
	</article>
	<?php
}

function tuningtalks_grid_topic_links( $limit = 4 ) {
	$categories = get_categories(
		array(
			'orderby'    => 'count',
			'order'      => 'DESC',
			'hide_empty' => true,
			'number'     => $limit,
		)
	);

	if ( empty( $categories ) ) {
		return;
	}
	?>
	<div class="tt-topic-links">
		<?php foreach ( $categories as $category ) : ?>
			<a class="tt-topic-pill" href="<?php echo esc_url( get_category_link( $category ) ); ?>">
				<?php echo esc_html( $category->name ); ?>
			</a>
		<?php endforeach; ?>
	</div>
	<?php
}
