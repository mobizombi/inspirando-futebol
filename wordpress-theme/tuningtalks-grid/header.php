<?php
/**
 * TuningTalks Grid header template.
 *
 * @package TuningTalks_Grid
 */

?><!DOCTYPE html>
<html <?php language_attributes(); ?> class="no-js">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<link rel="profile" href="https://gmpg.org/xfn/11">
	<?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div id="page" class="site tt-shell">
	<header id="masthead" class="site-header tt-topbar">
		<div class="tt-container">
			<div class="tt-topbar-inner">
				<a class="tt-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
					<span class="tt-brand-mark" aria-hidden="true">TT</span>
					<span>
						<span class="tt-brand-text"><?php bloginfo( 'name' ); ?></span>
						<span class="tt-brand-subtitle"><?php bloginfo( 'description' ); ?></span>
					</span>
				</a>

				<button class="tt-nav-toggle" type="button" aria-expanded="false" aria-controls="tt-mobile-panel" data-tt-nav-toggle>
					<span class="screen-reader-text"><?php esc_html_e( 'Toggle menu', 'tuningtalks-grid' ); ?></span>
					<span class="tt-nav-toggle-bar"></span>
					<span class="tt-nav-toggle-bar"></span>
					<span class="tt-nav-toggle-bar"></span>
				</button>

				<div class="tt-nav-wrap">
					<?php if ( has_nav_menu( 'primary' ) ) : ?>
						<nav class="tt-nav" aria-label="<?php esc_attr_e( 'Primary menu', 'tuningtalks-grid' ); ?>">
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
					<a class="tt-button" href="#tt-newsletter"><?php esc_html_e( 'Join newsletter', 'tuningtalks-grid' ); ?></a>
				</div>
			</div>

			<div id="tt-mobile-panel" class="tt-mobile-panel" data-tt-mobile-panel>
				<nav class="tt-mobile-menu" aria-label="<?php esc_attr_e( 'Mobile menu', 'tuningtalks-grid' ); ?>">
					<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'tuningtalks-grid' ); ?></a>
					<a href="<?php echo esc_url( home_url( '/#tt-latest' ) ); ?>"><?php esc_html_e( 'Latest', 'tuningtalks-grid' ); ?></a>
					<a href="<?php echo esc_url( home_url( '/#tt-topics' ) ); ?>"><?php esc_html_e( 'Topics', 'tuningtalks-grid' ); ?></a>
					<a href="<?php echo esc_url( home_url( '/#tt-newsletter' ) ); ?>"><?php esc_html_e( 'Subscribe', 'tuningtalks-grid' ); ?></a>
				</nav>
			</div>
		</div>
	</header>

	<div id="content" class="site-content">
