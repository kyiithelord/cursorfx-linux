.PHONY: validate package install uninstall
validate:
	./scripts/validate.sh
package:
	./scripts/package.sh
install:
	./scripts/install.sh
uninstall:
	./scripts/uninstall.sh
