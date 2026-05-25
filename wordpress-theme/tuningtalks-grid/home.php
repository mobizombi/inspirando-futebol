<?php
/**
 * Home template for the TuningTalks Grid child theme.
 *
 * @package TuningTalks_Grid
 */

get_header();
?>

<main class="tt-container tt-hero">
	<?php if ( have_posts() ) : ?>
		<?php
		$featured_post_id = 0;

		if ( ! is_paged() ) {
			the_post();
			$featured_post_id = get_the_ID();
		}

		$recent_posts = get_posts(
			array(
				'post_type'      => 'post',
				'posts_per_page' => 4,
				'post__not_in'   => $featured_post_id ? array( $featured_post_id ) : array(),
			)
		);
		?>

		<section class="tt-hero-intro">
			<div class="tt-hero-copy">
				<span class="tt-eyebrow"><?php esc_html_e( 'AI news, trends, and explainers', 'tuningtalks-grid' ); ?></span>
				<h1 class="tt-hero-title"><?php bloginfo( 'name' ); ?></h1>
				<p class="tt-hero-summary">
					<?php
					$description = get_bloginfo( 'description' );
					echo esc_html( $description ? $description : __( 'Clear coverage of the latest developments in AI, from product launches and model updates to the bigger industry shifts behind them.', 'tuningtalks-grid' ) );
					?>
				</p>

				<div class="tt-stats">
					<div class="tt-stat">
						<div class="tt-stat-label"><?php esc_html_e( 'Coverage', 'tuningtalks-grid' ); ?></div>
						<div class="tt-stat-value"><?php esc_html_e( 'Daily AI updates', 'tuningtalks-grid' ); ?></div>
					</div>
					<div class="tt-stat">
						<div class="tt-stat-label"><?php esc_html_e( 'Format', 'tuningtalks-grid' ); ?></div>
						<div class="tt-stat-value"><?php esc_html_e( 'News and insight', 'tuningtalks-grid' ); ?></div>
					</div>
					<div class="tt-stat">
						<div class="tt-stat-label"><?php esc_html_e( 'Topics', 'tuningtalks-grid' ); ?></div>
						<div class="tt-stat-value"><?php echo esc_html( wp_count_terms( array( 'taxonomy' => 'category', 'hide_empty' => true ) ) . ' ' . __( 'active categories', 'tuningtalks-grid' ) ); ?></div>
					</div>
				</div>
			</div>
		</section>

		<section class="tt-feature-layout">
			<div class="tt-feature-main">
				<?php if ( $featured_post_id ) : ?>
					<?php tuningtalks_grid_post_card( $featured_post_id, true ); ?>
				<?php endif; ?>
			</div>
			<div class="tt-sidebar-stack">
				<?php if ( ! empty( $recent_posts ) ) : ?>
					<section class="tt-sidebar-card">
						<span class="tt-section-label"><?php esc_html_e( 'Recent coverage', 'tuningtalks-grid' ); ?></span>
						<h3><?php esc_html_e( 'More from the latest AI cycle.', 'tuningtalks-grid' ); ?></h3>
						<div class="tt-sidebar-list">
							<?php foreach ( $recent_posts as $recent_post ) : ?>
								<a href="<?php echo esc_url( get_permalink( $recent_post ) ); ?>">
									<?php echo esc_html( get_the_title( $recent_post ) ); ?>
									<span><?php echo esc_html( get_the_date( '', $recent_post ) ); ?></span>
								</a>
							<?php endforeach; ?>
						</div>
					</section>
				<?php endif; ?>
			</div>
		</section>

		<section class="tt-section" id="tt-latest">
			<div class="tt-section-heading">
				<div>
					<div class="tt-section-label"><?php esc_html_e( 'Latest stories', 'tuningtalks-grid' ); ?></div>
					<h2 class="tt-section-title"><?php esc_html_e( 'Latest coverage', 'tuningtalks-grid' ); ?></h2>
				</div>
				<p class="tt-section-summary"><?php esc_html_e( 'Fresh reporting on AI products, policy, tools, and model updates in a cleaner magazine-style layout.', 'tuningtalks-grid' ); ?></p>
			</div>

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
		</section>

		<section class="tt-section" id="tt-topics">
			<div class="tt-post-grid">
				<section class="tt-info-panel">
					<span class="tt-section-label"><?php esc_html_e( 'Explore topics', 'tuningtalks-grid' ); ?></span>
					<h3><?php esc_html_e( 'Browse the subjects TuningTalks covers most.', 'tuningtalks-grid' ); ?></h3>
					<p><?php esc_html_e( 'Use category pages to jump directly into the parts of AI you care about, from model releases to practical tool updates.', 'tuningtalks-grid' ); ?></p>
					<?php tuningtalks_grid_topic_links( 6 ); ?>
				</section>

				<section class="tt-info-panel">
					<span class="tt-section-label"><?php esc_html_e( 'Stay current', 'tuningtalks-grid' ); ?></span>
					<h3><?php esc_html_e( 'Follow the latest model launches and product changes.', 'tuningtalks-grid' ); ?></h3>
					<p><?php esc_html_e( 'The redesigned homepage keeps new stories easy to scan on both desktop and mobile without burying them under sidebars and long archive lists.', 'tuningtalks-grid' ); ?></p>
				</section>

				<section class="tt-info-panel">
					<span class="tt-section-label"><?php esc_html_e( 'Subscribe', 'tuningtalks-grid' ); ?></span>
					<h3><?php esc_html_e( 'Get new AI stories in your inbox.', 'tuningtalks-grid' ); ?></h3>
					<p><?php esc_html_e( 'If you already have a newsletter tool, this section can connect to it. If not, it still gives readers a clear next step after browsing.', 'tuningtalks-grid' ); ?></p>
				</section>
			</div>
		</section>

		<section class="tt-newsletter" id="tt-newsletter">
			<div class="tt-section-label"><?php esc_html_e( 'Newsletter', 'tuningtalks-grid' ); ?></div>
			<h2><?php esc_html_e( 'Subscribe for the latest AI news and product updates.', 'tuningtalks-grid' ); ?></h2>
			<p><?php esc_html_e( 'Use this section for your email signup, Substack link, or another newsletter platform so readers can follow future posts more easily.', 'tuningtalks-grid' ); ?></p>
			<form class="tt-newsletter-form" action="#" method="post">
				<label class="screen-reader-text" for="tt-newsletter-email"><?php esc_html_e( 'Email address', 'tuningtalks-grid' ); ?></label>
				<input id="tt-newsletter-email" type="email" name="email" placeholder="<?php esc_attr_e( 'Enter your email', 'tuningtalks-grid' ); ?>">
				<button class="tt-button tt-button-light" type="submit"><?php esc_html_e( 'Subscribe', 'tuningtalks-grid' ); ?></button>
			</form>
		</section>

	<?php else : ?>
		<section class="tt-empty">
			<h2 class="tt-section-title"><?php esc_html_e( 'No posts found yet.', 'tuningtalks-grid' ); ?></h2>
			<p class="tt-section-summary"><?php esc_html_e( 'Publish a few posts and they will appear here automatically.', 'tuningtalks-grid' ); ?></p>
		</section>
	<?php endif; ?>
</main>

<?php
get_footer();
