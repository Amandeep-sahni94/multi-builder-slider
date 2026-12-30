<?php
/**
 * Elementor integration bootstrap.
 *
 * @package multi-builder-slider
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

final class ELEMENTOR_AIOS_SLIDER {

	/**
	 * Plugin Version.
	 *
	 * @var string
	 */
	const VERSION = '1.2.1';

	/**
	 * Minimum Elementor Version.
	 *
	 * @var string
	 */
	const MINIMUM_ELEMENTOR_VERSION = '3.5.0';

	/**
	 * Minimum PHP Version.
	 *
	 * @var string
	 */
	const MINIMUM_PHP_VERSION = '7.4';

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'init', array( $this, 'i18n' ) );
		add_action( 'plugins_loaded', array( $this, 'init' ) );
	}

	/**
	 * Load plugin translations.
	 */
	public function i18n() {
		load_plugin_textdomain( 'multi-builder-slider', false, dirname( plugin_basename( ELEMENTOR_AIOS_SLIDER ) ) . '/languages' );
		load_plugin_textdomain( 'aios', false, dirname( plugin_basename( ELEMENTOR_AIOS_SLIDER ) ) . '/languages' );
	}

	/**
	 * Start the Elementor widget integration when Elementor is ready.
	 */
	public function init() {
		// Elementor is optional. The block works without it.
		if ( ! did_action( 'elementor/loaded' ) ) {
			return;
		}

		if ( ! defined( 'ELEMENTOR_VERSION' ) || ! version_compare( ELEMENTOR_VERSION, self::MINIMUM_ELEMENTOR_VERSION, '>=' ) ) {
			add_action( 'admin_notices', array( $this, 'admin_notice_minimum_elementor_version' ) );
			return;
		}

		if ( version_compare( PHP_VERSION, self::MINIMUM_PHP_VERSION, '<' ) ) {
			add_action( 'admin_notices', array( $this, 'admin_notice_minimum_php_version' ) );
			return;
		}

		require_once __DIR__ . '/register-widget.php';
	}

	/**
	 * Admin notice for an old Elementor version.
	 */
	public function admin_notice_minimum_elementor_version() {
		echo wp_kses_post(
			sprintf(
				'<div class="notice notice-warning is-dismissible"><p><strong>"%1$s"</strong> requires <strong>"%2$s"</strong> version %3$s or greater.</p></div>',
				'Multi Builder Slider',
				'Elementor',
				self::MINIMUM_ELEMENTOR_VERSION
			)
		);
	}

	/**
	 * Admin notice for an old PHP version.
	 */
	public function admin_notice_minimum_php_version() {
		echo wp_kses_post(
			sprintf(
				'<div class="notice notice-warning is-dismissible"><p><strong>"%1$s"</strong> requires PHP version %2$s or greater.</p></div>',
				'Multi Builder Slider',
				self::MINIMUM_PHP_VERSION
			)
		);
	}
}

new ELEMENTOR_AIOS_SLIDER();
