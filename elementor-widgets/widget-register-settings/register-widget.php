<?php
/**
 * Register the Elementor widget and its assets.
 *
 * @package multi-builder-slider
 */

namespace ElementorAiosSlider;

// Security Note: Blocks direct access to the plugin PHP files.
defined( 'ABSPATH' ) || die();

class Register_AIOS_Widget {

	private static $instance = null;

	public static function instance() {
		if ( is_null( self::$instance ) ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	private function include_widgets_files() {
		require_once plugin_dir_path( ELEMENTOR_AIOS_SLIDER ) . 'elementor-widgets/traits/aios-widget-controls.php';
		require_once plugin_dir_path( ELEMENTOR_AIOS_SLIDER ) . 'elementor-widgets/aios-slider.php';
	}

	public function register_frontend_scripts() {
		$file = plugin_dir_path( ELEMENTOR_AIOS_SLIDER ) . 'elementor-widgets/assets/js/aios-script.js';
		$ver  = file_exists( $file ) ? (string) filemtime( $file ) : ELEMENTOR_AIOS_SLIDER::VERSION;

		wp_register_script(
			'aios-script',
			plugins_url( 'elementor-widgets/assets/js/aios-script.js', ELEMENTOR_AIOS_SLIDER ),
			array( 'jquery' ),
			$ver,
			true
		);
	}

	public function register_frontend_styles() {
		$file = plugin_dir_path( ELEMENTOR_AIOS_SLIDER ) . 'elementor-widgets/assets/css/aiso-style.css';
		$ver  = file_exists( $file ) ? (string) filemtime( $file ) : ELEMENTOR_AIOS_SLIDER::VERSION;

		wp_register_style(
			'aiso-style',
			plugins_url( 'elementor-widgets/assets/css/aiso-style.css', ELEMENTOR_AIOS_SLIDER ),
			array(),
			$ver
		);

		wp_register_style(
			'mbs-presets',
			plugins_url( 'assets/css/presets.css', ELEMENTOR_AIOS_SLIDER ),
			array(),
			defined( 'MBS_VERSION' ) ? MBS_VERSION : ELEMENTOR_AIOS_SLIDER::VERSION
		);
	}

	public function register_widgets() {
		$this->include_widgets_files();

		if ( class_exists( '\Elementor\Plugin' ) && isset( \Elementor\Plugin::$instance->widgets_manager ) ) {
			\Elementor\Plugin::$instance->widgets_manager->register( new Widgets\Aios_widget_slider() );
		}
	}

	public function __construct() {
		add_action( 'elementor/widgets/register', array( $this, 'register_widgets' ) );
		add_action( 'elementor/frontend/after_register_scripts', array( $this, 'register_frontend_scripts' ), 10 );
		add_action( 'elementor/frontend/after_register_styles', array( $this, 'register_frontend_styles' ), 10 );
	}
}

Register_AIOS_Widget::instance();
