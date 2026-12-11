package br.edu.ufpel.mapacultural.Config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class UploadConfig implements WebMvcConfigurer {
    @Value("${app.upload.dir:uploads}") private String diretorio;
    @Override public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String local = Paths.get(diretorio).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler("/uploads/**").addResourceLocations(local);
    }
}
