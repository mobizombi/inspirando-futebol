<?php
/**
 * TuningTalks Grid footer template.
 *
 * @package TuningTalks_Grid
 */

?>
	</div><!-- #content -->

	<footer id="colophon" class="site-footer tt-footer">
		<div class="tt-container">
			<div class="tt-footer-grid">
				<div>
					<h3><?php bloginfo( 'name' ); ?></h3>
					<p><?php bloginfo( 'description' ); ?></p>
				</div>

				<div>
					<h3><?php esc_html_e( 'Navigate', 'tuningtalks-grid' ); ?></h3>
					<?php if ( has_nav_menu( 'primary' ) ) : ?>
						<nav class="tt-footer-nav" aria-label="<?php esc_attr_e( 'Footer menu', 'tuningtalks-grid' ); ?>">
							<?php
							wp_nav_menu(
								array(
									'theme_location' => 'primary',
									'container'      => false,
									'menu_class'     => 'menu',
									'fallback_cb'    => false,
								)
							);
							?>
						</nav>
					<?php endif; ?>
				</div>

				<div>
					<h3><?php esc_html_e( 'About', 'tuningtalks-grid' ); ?></h3>
					<p><?php esc_html_e( 'TuningTalks covers AI news, product shifts, and the trends shaping how people use intelligent tools.', 'tuningtalks-grid' ); ?></p>
				</div>
			</div>
		</div>
	</footer>
</div><!-- #page -->

<?php wp_footer(); ?>
</body>
</html>
